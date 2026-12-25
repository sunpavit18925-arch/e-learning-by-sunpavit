-- =============================================================================
-- E-LEARNING PLATFORM — PRODUCTION DATABASE SCHEMA (MySQL 8.0+ / MariaDB 10.6+)
-- =============================================================================
-- Author : Sunpavit
-- Purpose: Portfolio & technical review schema showcasing:
--   1. Normalized 3NF relational modeling (12 core tables + contact_messages)
--   2. Referential integrity (FK cascade/restrict rules, UNIQUE, CHECK, ENUM)
--   3. Query-driven composite indexing & FULLTEXT search
--   4. Analytical Views using CTEs, Window Functions & conditional aggregation
--
-- Note: Seed data below contains synthetic demo records only (no real PII).
-- =============================================================================

CREATE DATABASE IF NOT EXISTS elearning_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE elearning_db;

-- Disable FK checks only during clean rebuild of dependent objects
SET FOREIGN_KEY_CHECKS = 0;

DROP VIEW IF EXISTS v_course_analytics;
DROP VIEW IF EXISTS v_quiz_leaderboard;
DROP VIEW IF EXISTS v_student_progress_summary;

DROP TABLE IF EXISTS student_answers;
DROP TABLE IF EXISTS quiz_attempts;
DROP TABLE IF EXISTS user_lesson_progress;
DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS question_options;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS quizzes;
DROP TABLE IF EXISTS lessons;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- 1. IDENTITY & ACCESS
-- =============================================================================

CREATE TABLE users (
  user_id       INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)     NOT NULL,
  first_name    VARCHAR(100)    NOT NULL,
  last_name     VARCHAR(100)    NOT NULL,
  email         VARCHAR(254)    NOT NULL,
  password_hash VARCHAR(255)    NOT NULL COMMENT 'bcrypt hash (never plaintext)',
  image         VARCHAR(255)    NOT NULL DEFAULT 'pic_default.jpg',
  role          ENUM('student', 'instructor', 'admin') NOT NULL DEFAULT 'student',
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role_name (role, first_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 2. COURSE CATALOG & CURRICULUM
-- =============================================================================

CREATE TABLE categories (
  category_id   INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)    NOT NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (category_id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE courses (
  course_id     INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  title         VARCHAR(200)    NOT NULL,
  description   TEXT            NOT NULL,
  price         DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,
  instructor_id INT UNSIGNED    NOT NULL,
  category_id   INT UNSIGNED    NULL,
  thumbnail_url VARCHAR(255)    NOT NULL DEFAULT 'pic_default.jpg',
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (course_id),
  INDEX idx_courses_category_created (category_id, course_id DESC),
  INDEX idx_courses_instructor (instructor_id),
  FULLTEXT KEY ftx_courses_search (title, description),

  CONSTRAINT fk_courses_instructor
    FOREIGN KEY (instructor_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_courses_category
    FOREIGN KEY (category_id) REFERENCES categories (category_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_courses_price_non_negative
    CHECK (price >= 0.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lessons (
  lesson_id     INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  course_id     INT UNSIGNED    NOT NULL,
  title         VARCHAR(200)    NOT NULL,
  content_type  ENUM('video', 'text', 'quiz') NOT NULL DEFAULT 'text',
  content_url   TEXT            NOT NULL,
  order_index   INT UNSIGNED    NOT NULL DEFAULT 1,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (lesson_id),
  -- Covers ORDER BY order_index, lesson_id filtered by course_id (no filesort)
  INDEX perf_lesson_order (course_id, order_index, lesson_id),

  CONSTRAINT fk_lessons_course
    FOREIGN KEY (course_id) REFERENCES courses (course_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 3. ASSESSMENTS (QUIZZES, QUESTIONS, OPTIONS)
-- =============================================================================

CREATE TABLE quizzes (
  quiz_id       INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  course_id     INT UNSIGNED    NOT NULL,
  title         VARCHAR(200)    NOT NULL,
  time_limit    INT UNSIGNED    NOT NULL DEFAULT 15 COMMENT 'minutes (0 = unlimited)',
  passing_score TINYINT UNSIGNED NOT NULL DEFAULT 60 COMMENT 'percentage 1..100',
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (quiz_id),
  INDEX idx_quizzes_course (course_id, quiz_id),

  CONSTRAINT fk_quizzes_course
    FOREIGN KEY (course_id) REFERENCES courses (course_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_quizzes_passing_score
    CHECK (passing_score BETWEEN 1 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE questions (
  question_id   INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  quiz_id       INT UNSIGNED    NOT NULL,
  question_text TEXT            NOT NULL,
  question_type ENUM('multiple_choice', 'true_false') NOT NULL DEFAULT 'multiple_choice',
  points        SMALLINT UNSIGNED NOT NULL DEFAULT 1,

  PRIMARY KEY (question_id),
  INDEX idx_questions_quiz (quiz_id, question_id),

  CONSTRAINT fk_questions_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizzes (quiz_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_questions_points_positive
    CHECK (points > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE question_options (
  option_id     INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  question_id   INT UNSIGNED    NOT NULL,
  option_text   VARCHAR(500)    NOT NULL,
  is_correct    TINYINT(1)      NOT NULL DEFAULT 0,

  PRIMARY KEY (option_id),
  INDEX idx_options_question (question_id, option_id),

  CONSTRAINT fk_options_question
    FOREIGN KEY (question_id) REFERENCES questions (question_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_options_is_correct
    CHECK (is_correct IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 4. ENROLLMENTS, PROGRESS & ATTEMPTS
-- =============================================================================

CREATE TABLE enrollments (
  enrollment_id       BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  user_id             INT UNSIGNED     NOT NULL,
  course_id           INT UNSIGNED     NOT NULL,
  progress_percentage TINYINT UNSIGNED NOT NULL DEFAULT 0,
  enrollment_date     TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (enrollment_id),
  -- Prevents duplicate enrollments & serves user-course lookups as covering key
  UNIQUE KEY perf_enrollment_user_course (user_id, course_id),
  INDEX idx_enrollments_course (course_id),

  CONSTRAINT fk_enrollments_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_course
    FOREIGN KEY (course_id) REFERENCES courses (course_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_enrollments_progress
    CHECK (progress_percentage BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE user_lesson_progress (
  progress_id   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       INT UNSIGNED    NOT NULL,
  lesson_id     INT UNSIGNED    NOT NULL,
  is_completed  TINYINT(1)      NOT NULL DEFAULT 0,
  completed_at  TIMESTAMP       NULL DEFAULT NULL,

  PRIMARY KEY (progress_id),
  UNIQUE KEY uq_progress_user_lesson (user_id, lesson_id),
  -- Covering index for EXISTS(...) lesson completion count queries
  INDEX perf_progress_user_lesson (user_id, lesson_id, is_completed),

  CONSTRAINT fk_progress_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_progress_lesson
    FOREIGN KEY (lesson_id) REFERENCES lessons (lesson_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_progress_completed
    CHECK (is_completed IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quiz_attempts (
  attempt_id         BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  user_id            INT UNSIGNED     NOT NULL,
  quiz_id            INT UNSIGNED     NOT NULL,
  score_obtained     TINYINT UNSIGNED NOT NULL DEFAULT 0,
  is_passed          TINYINT(1)       NOT NULL DEFAULT 0,
  time_spent_seconds INT UNSIGNED     NOT NULL DEFAULT 0,
  attempt_date       TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (attempt_id),
  -- Latest attempt lookup for a user on a specific quiz
  INDEX perf_attempt_user_quiz_date (user_id, quiz_id, attempt_date, attempt_id),
  -- Paginated quiz history per user
  INDEX perf_attempt_user_date (user_id, attempt_date, attempt_id),
  -- Covering index for window-function leaderboard ranking
  INDEX perf_attempt_quiz_ranking (quiz_id, user_id, score_obtained, time_spent_seconds, attempt_date, attempt_id),

  CONSTRAINT fk_attempts_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_attempts_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizzes (quiz_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_attempts_score
    CHECK (score_obtained BETWEEN 0 AND 100),
  CONSTRAINT chk_attempts_passed
    CHECK (is_passed IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE student_answers (
  answer_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_id    BIGINT UNSIGNED NOT NULL,
  question_id   INT UNSIGNED    NOT NULL,
  option_id     INT UNSIGNED    NOT NULL,
  is_correct    TINYINT(1)      NOT NULL DEFAULT 0,

  PRIMARY KEY (answer_id),
  UNIQUE KEY uq_answer_attempt_question (attempt_id, question_id),
  INDEX idx_answers_question (question_id),

  CONSTRAINT fk_answers_attempt
    FOREIGN KEY (attempt_id) REFERENCES quiz_attempts (attempt_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_answers_question
    FOREIGN KEY (question_id) REFERENCES questions (question_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_answers_option
    FOREIGN KEY (option_id) REFERENCES question_options (option_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_answers_correct
    CHECK (is_correct IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 5. NOTIFICATIONS & SUPPORT MESSAGES
-- =============================================================================

CREATE TABLE notifications (
  noti_id       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       INT UNSIGNED    NOT NULL,
  title         VARCHAR(200)    NOT NULL,
  message       TEXT            NOT NULL,
  link          VARCHAR(255)    NOT NULL DEFAULT '',
  is_read       TINYINT(1)      NOT NULL DEFAULT 0,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (noti_id),
  -- Supports paginated inbox ordered by newest first
  INDEX perf_notification_date (user_id, created_at, noti_id),
  -- Fast unread badge count
  INDEX perf_notification_unread (user_id, is_read),

  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_notifications_read
    CHECK (is_read IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE contact_messages (
  message_id    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(120)    NOT NULL,
  email         VARCHAR(254)    NOT NULL,
  subject       VARCHAR(200)    NOT NULL,
  message       TEXT            NOT NULL,
  status        ENUM('unread', 'read', 'resolved') NOT NULL DEFAULT 'unread',
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (message_id),
  INDEX contact_status_date (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 6. ANALYTICAL VIEWS (Window Functions & CTEs)
-- =============================================================================

-- Best score per learner per quiz, ranked with tie-breakers (time -> date -> id)
CREATE VIEW v_quiz_leaderboard AS
WITH ranked_user_attempts AS (
  SELECT
    a.quiz_id,
    a.user_id,
    a.score_obtained AS top_score,
    a.time_spent_seconds AS best_time,
    MAX(a.is_passed) OVER (PARTITION BY a.quiz_id, a.user_id) AS has_passed,
    MAX(a.attempt_date) OVER (PARTITION BY a.quiz_id, a.user_id) AS last_attempt_date,
    ROW_NUMBER() OVER (
      PARTITION BY a.quiz_id, a.user_id
      ORDER BY a.score_obtained DESC, a.time_spent_seconds ASC, a.attempt_date DESC, a.attempt_id DESC
    ) AS rn
  FROM quiz_attempts a
)
SELECT
  r.quiz_id,
  DENSE_RANK() OVER (
    PARTITION BY r.quiz_id
    ORDER BY r.top_score DESC, r.best_time ASC, r.last_attempt_date ASC
  ) AS rank_position,
  u.user_id,
  u.username,
  CONCAT(u.first_name, ' ', u.last_name) AS full_name,
  r.top_score,
  r.best_time,
  r.has_passed,
  r.last_attempt_date
FROM ranked_user_attempts r
JOIN users u ON u.user_id = r.user_id
WHERE r.rn = 1;

-- Course KPI summary for admin / instructor dashboard
CREATE VIEW v_course_analytics AS
SELECT
  c.course_id,
  c.title AS course_title,
  cat.name AS category_name,
  CONCAT(u.first_name, ' ', u.last_name) AS instructor_name,
  COUNT(DISTINCT l.lesson_id) AS total_lessons,
  COUNT(DISTINCT e.user_id) AS enrolled_students,
  ROUND(COALESCE(AVG(e.progress_percentage), 0), 2) AS avg_progress_pct,
  COUNT(DISTINCT qa.attempt_id) AS total_quiz_attempts,
  ROUND(COALESCE(AVG(qa.score_obtained), 0), 2) AS avg_quiz_score,
  ROUND(
    COALESCE(SUM(CASE WHEN qa.is_passed = 1 THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(qa.attempt_id), 0), 0),
    2
  ) AS pass_rate_pct
FROM courses c
JOIN users u ON u.user_id = c.instructor_id
LEFT JOIN categories cat ON cat.category_id = c.category_id
LEFT JOIN lessons l ON l.course_id = c.course_id
LEFT JOIN enrollments e ON e.course_id = c.course_id
LEFT JOIN quizzes q ON q.course_id = c.course_id
LEFT JOIN quiz_attempts qa ON qa.quiz_id = q.quiz_id
GROUP BY c.course_id, c.title, cat.name, u.first_name, u.last_name;

-- Per-student learning completion summary
CREATE VIEW v_student_progress_summary AS
SELECT
  u.user_id,
  u.username,
  CONCAT(u.first_name, ' ', u.last_name) AS student_name,
  COUNT(DISTINCT e.course_id) AS enrolled_courses,
  SUM(CASE WHEN e.progress_percentage = 100 THEN 1 ELSE 0 END) AS completed_courses,
  ROUND(COALESCE(AVG(e.progress_percentage), 0), 2) AS overall_avg_progress,
  COUNT(DISTINCT CASE WHEN qa.is_passed = 1 THEN qa.quiz_id END) AS passed_quizzes
FROM users u
LEFT JOIN enrollments e ON e.user_id = u.user_id
LEFT JOIN quiz_attempts qa ON qa.user_id = u.user_id
WHERE u.role = 'student'
GROUP BY u.user_id, u.username, u.first_name, u.last_name;

-- =============================================================================
-- 7. SYNTHETIC DEMO SEED DATA (NO REAL PII)
-- =============================================================================

INSERT INTO users (user_id, username, first_name, last_name, email, password_hash, role) VALUES
  (1, 'sunpavit',       'Sunpavit', 'Admin',   'admin@example.local',      '$2b$10$demoPlaceholderHashOnlyNotForProductionUse00000000001', 'admin'),
  (2, 'teacher_jane',   'Jane',     'Srisuk',  'jane@example.local',       '$2b$10$demoPlaceholderHashOnlyNotForProductionUse00000000002', 'instructor'),
  (3, 'teacher_mike',   'Mike',     'Wattana', 'mike@example.local',       '$2b$10$demoPlaceholderHashOnlyNotForProductionUse00000000003', 'instructor'),
  (4, 'poppapon',       'Poppapon', 'Rattana', 'student1@example.local',   '$2b$10$demoPlaceholderHashOnlyNotForProductionUse00000000004', 'student'),
  (5, 'sunpawit',       'Sunpawit', 'Somchai', 'student2@example.local',   '$2b$10$demoPlaceholderHashOnlyNotForProductionUse00000000005', 'student');

INSERT INTO categories (category_id, name) VALUES
  (1, 'Web Development'),
  (2, 'Programming'),
  (3, 'Database & SQL'),
  (4, 'UI/UX Design');

INSERT INTO courses (course_id, title, description, price, instructor_id, category_id, thumbnail_url) VALUES
  (1, 'Modern HTML5, CSS3 & Responsive Layout', 'Semantic markup, Flexbox, CSS Grid, and mobile-first styling.', 0.00, 2, 1, 'pic_default.jpg'),
  (2, 'TypeScript & Node.js REST API Engineering', 'Layered Express API architecture, JWT auth, validation, and testing.', 0.00, 3, 2, 'pic_default.jpg'),
  (3, 'MySQL Schema Design & Query Optimization', '3NF normalization, composite indexing, EXPLAIN plans, and window functions.', 0.00, 2, 3, 'pic_default.jpg');

INSERT INTO lessons (lesson_id, course_id, title, content_type, content_url, order_index) VALUES
  (1, 1, 'Semantic HTML5 Fundamentals',        'text',  'Use header, nav, main, section, and footer for accessibility.', 1),
  (2, 1, 'Flexbox & CSS Grid Layouts',         'video', 'https://www.youtube.com/watch?v=fYq5PXgSsbE', 2),
  (3, 2, 'TypeScript Strict Mode Setup',       'text',  'Configure tsconfig.json and typed request/response handlers.', 1),
  (4, 2, 'Building REST Endpoints in Express', 'video', 'https://www.youtube.com/watch?v=SccSCuHhOw0', 2),
  (5, 3, 'Normalization & Foreign Keys',       'text',  'Design 3NF tables with explicit cascade and restrict rules.', 1),
  (6, 3, 'Composite Indexes & Leftmost Prefix','text',  'Match index column order to WHERE, JOIN, and ORDER BY.', 2);

INSERT INTO quizzes (quiz_id, course_id, title, time_limit, passing_score) VALUES
  (1, 1, 'HTML5 & CSS3 Assessment', 10, 60),
  (2, 3, 'MySQL Indexing Quiz',     15, 60);

INSERT INTO questions (question_id, quiz_id, question_text, question_type, points) VALUES
  (1, 1, 'Which HTML5 tag represents the dominant content of a document?', 'multiple_choice', 1),
  (2, 2, 'Which index column order best serves WHERE quiz_id = ? ORDER BY score_obtained DESC?', 'multiple_choice', 1);

INSERT INTO question_options (option_id, question_id, option_text, is_correct) VALUES
  (1, 1, '<main>', 1),
  (2, 1, '<font>', 0),
  (3, 2, '(quiz_id, score_obtained)', 1),
  (4, 2, '(score_obtained, quiz_id)', 0);

INSERT INTO enrollments (user_id, course_id, progress_percentage) VALUES
  (4, 1, 100),
  (4, 2, 50),
  (5, 1, 50);

INSERT INTO user_lesson_progress (user_id, lesson_id, is_completed, completed_at) VALUES
  (4, 1, 1, NOW()),
  (4, 2, 1, NOW()),
  (4, 3, 1, NOW()),
  (5, 1, 1, NOW());

INSERT INTO quiz_attempts (user_id, quiz_id, score_obtained, is_passed, time_spent_seconds) VALUES
  (4, 1, 100, 1, 85),
  (5, 1,  50, 0, 120),
  (5, 1, 100, 1, 95);

-- =============================================================================
-- 8. SHOWCASE QUERIES FOR TECHNICAL REVIEW (uncomment to execute)
-- =============================================================================

-- Q1: Leaderboard using Window Function View (leverages perf_attempt_quiz_ranking)
-- SELECT * FROM v_quiz_leaderboard WHERE quiz_id = 1 ORDER BY rank_position LIMIT 10;

-- Q2: Course analytics dashboard
-- SELECT * FROM v_course_analytics ORDER BY enrolled_students DESC, avg_quiz_score DESC;

-- Q3: Identify courses with lowest pass rate (actionable curriculum insight)
-- SELECT course_title, total_quiz_attempts, pass_rate_pct
-- FROM v_course_analytics
-- WHERE total_quiz_attempts > 0 AND pass_rate_pct < 70
-- ORDER BY pass_rate_pct ASC;

-- Q4: Verify index usage with EXPLAIN
-- EXPLAIN SELECT lesson_id, title
-- FROM lessons
-- WHERE course_id = 1
-- ORDER BY order_index, lesson_id;

-- Q5: Safe transactional progress recalculation (no race condition on duplicate rows)
-- START TRANSACTION;
--   INSERT INTO user_lesson_progress (user_id, lesson_id, is_completed, completed_at)
--   VALUES (4, 1, 1, NOW())
--   ON DUPLICATE KEY UPDATE is_completed = VALUES(is_completed), completed_at = NOW();
--
--   UPDATE enrollments e
--   SET e.progress_percentage = (
--     SELECT ROUND(COUNT(CASE WHEN p.is_completed = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0))
--     FROM lessons l
--     LEFT JOIN user_lesson_progress p ON p.lesson_id = l.lesson_id AND p.user_id = e.user_id
--     WHERE l.course_id = e.course_id
--   )
--   WHERE e.user_id = 4 AND e.course_id = 1;
-- COMMIT;
