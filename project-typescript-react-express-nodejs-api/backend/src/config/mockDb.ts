import type { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

type Role = 'admin' | 'instructor' | 'student';
type MessageStatus = 'unread' | 'read' | 'resolved';

interface UserRow {
  user_id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  password_hash: string;
  image: string;
  role: Role;
  created_at: string;
}

interface CategoryRow {
  category_id: number;
  name: string;
}

interface CourseRow {
  course_id: number;
  title: string;
  description: string;
  price: number;
  instructor_id: number;
  category_id: number;
  thumbnail_url: string;
  created_at: string;
}

interface LessonRow {
  lesson_id: number;
  course_id: number;
  title: string;
  content_type: 'video' | 'text' | 'quiz';
  content_url: string;
  order_index: number;
}

interface QuizRow {
  quiz_id: number;
  course_id: number;
  title: string;
  time_limit: number;
  passing_score: number;
}

interface QuestionRow {
  question_id: number;
  quiz_id: number;
  question_text: string;
  question_type: string;
  points: number;
}

interface OptionRow {
  option_id: number;
  question_id: number;
  option_text: string;
  is_correct: number;
}

interface EnrollmentRow {
  enrollment_id: number;
  user_id: number;
  course_id: number;
  enrollment_date: string;
  progress_percentage: number;
}

interface LessonProgressRow {
  progress_id: number;
  user_id: number;
  lesson_id: number;
  is_completed: number;
  completed_at: string;
}

interface QuizAttemptRow {
  attempt_id: number;
  user_id: number;
  quiz_id: number;
  score_obtained: number;
  is_passed: number;
  time_spent_seconds: number;
  attempt_date: string;
}

interface StudentAnswerRow {
  answer_id: number;
  attempt_id: number;
  question_id: number;
  option_id: number;
  is_correct: number;
}

interface NotificationRow {
  noti_id: number;
  user_id: number;
  title: string;
  message: string;
  link: string;
  is_read: number;
  created_at: string;
}

interface ContactMessageRow {
  message_id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
  updated_at: string;
}

const nowIso = () => new Date().toISOString();
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const likeToRegex = (pattern: string) => {
  const escaped = pattern
    .replace(/=([%_])/g, '\u0000$1')
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/%/g, '.*')
    .replace(/_/g, '.')
    .replace(/\u0000(%|_)/g, '$1');
  return new RegExp(escaped, 'i');
};

const demoPassHash = '$2b$10$mockhashforinmemorydemomode0000000000000000000000000';

const users: UserRow[] = [
  { user_id: 1, username: 'sunpavit', first_name: 'Sunpavit', last_name: 'Admin', email: 'sunpavit@elearning.local', password_hash: demoPassHash, image: 'profile_1_1783414203.jpg', role: 'admin', created_at: daysAgo(120) },
  { user_id: 2, username: 'teacher_jane', first_name: 'Jane', last_name: 'Srisuk', email: 'jane@elearning.local', password_hash: demoPassHash, image: 'pom.jpg', role: 'instructor', created_at: daysAgo(90) },
  { user_id: 3, username: 'teacher_mike', first_name: 'Mike', last_name: 'Wattana', email: 'mike@elearning.local', password_hash: demoPassHash, image: 'pom2.jpg', role: 'instructor', created_at: daysAgo(85) },
  { user_id: 4, username: 'teacher_harvey', first_name: 'Harvey', last_name: 'Chen', email: 'harvey@elearning.local', password_hash: demoPassHash, image: 'course_699fc415e5b8c.jpg', role: 'instructor', created_at: daysAgo(80) },
  { user_id: 5, username: 'poppapon', first_name: 'Poppapon', last_name: 'Rattana', email: 'poppapon@elearning.local', password_hash: demoPassHash, image: 'course_6a4f46b873826.jpg', role: 'student', created_at: daysAgo(60) },
  { user_id: 6, username: 'sunpawit', first_name: 'Sunpawit', last_name: 'Somchai', email: 'sunpawit@elearning.local', password_hash: demoPassHash, image: 'pic_default.jpg', role: 'student', created_at: daysAgo(45) },
];

const categories: CategoryRow[] = [
  { category_id: 1, name: 'Web Development' },
  { category_id: 2, name: 'Programming' },
  { category_id: 3, name: 'Database & SQL' },
  { category_id: 4, name: 'UI/UX Design' },
  { category_id: 5, name: 'Data & AI' },
];

const courses: CourseRow[] = [
  { course_id: 1, title: 'พื้นฐาน HTML5, CSS3 และการสร้างเว็บสมัยใหม่', description: 'เรียนรู้โครงสร้างหน้าเว็บ การจัด Layout ด้วย Flexbox & Grid พร้อมพื้นฐาน Responsive Design สำหรับผู้เริ่มต้น', price: 0, instructor_id: 2, category_id: 1, thumbnail_url: 'course_696dde3c8c284.png', created_at: daysAgo(40) },
  { course_id: 2, title: 'TypeScript และ Node.js API สำหรับมืออาชีพ', description: 'สร้าง REST API ด้วย Express และ TypeScript ตั้งแต่โครงสร้างโปรเจกต์ การจัดการสิทธิ์ ไปจนถึงการ Deploy จริง', price: 0, instructor_id: 3, category_id: 2, thumbnail_url: 'course_696ddfb5ca40c.jpg', created_at: daysAgo(35) },
  { course_id: 3, title: 'ออกแบบฐานข้อมูล MySQL และเขียน Query ให้เร็ว', description: 'เจาะลึกการออกแบบ Schema, Normalization, การสร้าง Index และการปรับประสิทธิภาพคำสั่ง SQL', price: 0, instructor_id: 4, category_id: 3, thumbnail_url: 'course_698d6729a712f.png', created_at: daysAgo(30) },
  { course_id: 4, title: 'Next.js App Router & React 19 Full Course', description: 'พัฒนาเว็บแอปสมัยใหม่ด้วย Next.js App Router, Components, State Management และ Tailwind CSS', price: 0, instructor_id: 2, category_id: 1, thumbnail_url: 'course_19_1770628194.jpg', created_at: daysAgo(25) },
  { course_id: 5, title: 'UI/UX Design ด้วยหลักการ Usability', description: 'เรียนรู้การวาง Wireframe, User Flow, Color Contrast และออกแบบหน้าจอให้ใช้งานง่ายบนทุกอุปกรณ์', price: 0, instructor_id: 3, category_id: 4, thumbnail_url: 'course_30_1770628215.jpg', created_at: daysAgo(20) },
  { course_id: 6, title: 'Intro to Python & Data Analysis', description: 'เริ่มต้นวิเคราะห์ข้อมูลด้วย Python พร้อมแนวคิดการจัดการข้อมูลและสรุปผลเชิงสถิติเบื้องต้น', price: 0, instructor_id: 4, category_id: 5, thumbnail_url: 'course_699fc415e5b8c.jpg', created_at: daysAgo(15) },
  { course_id: 7, title: 'Git & GitHub สำหรับการทำงานเป็นทีม', description: 'เข้าใจการสร้าง Branch, Pull Request, Code Review และจัดการ Merge Conflict อย่างมั่นใจ', price: 0, instructor_id: 2, category_id: 2, thumbnail_url: 'course_6a4f46b873826.jpg', created_at: daysAgo(10) },
];

const lessons: LessonRow[] = [
  { lesson_id: 1, course_id: 1, title: 'แนะนำโครงสร้าง HTML5', content_type: 'text', content_url: 'HTML5 ใช้ semantic tags เช่น header, nav, main, section, footer เพื่อทำให้โค้ดอ่านง่ายและดีต่อ SEO', order_index: 1 },
  { lesson_id: 2, course_id: 1, title: 'จัดเลย์เอาต์ด้วย Flexbox และ Grid', content_type: 'video', content_url: 'https://www.youtube.com/watch?v=fYq5PXgSsbE', order_index: 2 },
  { lesson_id: 3, course_id: 1, title: 'Responsive Design และ Media Query', content_type: 'text', content_url: 'ออกแบบ Mobile-first ด้วย Tailwind CSS เช่น sm:, md:, lg:, xl: เพื่อรองรับทุกขนาดหน้าจอ', order_index: 3 },
  { lesson_id: 4, course_id: 2, title: 'ตั้งค่า TypeScript Project', content_type: 'text', content_url: 'ตั้งค่า tsconfig.json และแยกโฟลเดอร์ controllers, routes, middlewares และ config อย่างเป็นระบบ', order_index: 1 },
  { lesson_id: 5, course_id: 2, title: 'สร้าง Express REST API', content_type: 'video', content_url: 'https://www.youtube.com/watch?v=SccSCuHhOw0', order_index: 2 },
  { lesson_id: 6, course_id: 3, title: 'พื้นฐาน Relational Database', content_type: 'text', content_url: 'ทำความเข้าใจ Primary Key, Foreign Key และความสัมพันธ์แบบ 1:1, 1:N, M:N', order_index: 1 },
  { lesson_id: 7, course_id: 3, title: 'การใช้ Index เพื่อเพิ่มความเร็ว', content_type: 'text', content_url: 'สร้าง Composite Index ให้ตรงกับเงื่อนไข WHERE และ ORDER BY เพื่อลด Full Table Scan', order_index: 2 },
  { lesson_id: 8, course_id: 4, title: 'ทำความรู้จัก App Router', content_type: 'text', content_url: 'จัดการ routing ด้วยไฟล์ page.tsx และ layout.tsx ภายใต้โฟลเดอร์ src/app', order_index: 1 },
  { lesson_id: 9, course_id: 5, title: 'หลักการออกแบบ User Flow', content_type: 'text', content_url: 'เริ่มจากการเข้าใจเป้าหมายผู้ใช้ ลดขั้นตอนที่ไม่จำเป็น และใช้ข้อความปุ่มที่ชัดเจน', order_index: 1 },
  { lesson_id: 10, course_id: 6, title: 'เริ่มต้น Python สำหรับงานข้อมูล', content_type: 'text', content_url: 'เรียนรู้ List, Dictionary, Function และการสรุปข้อมูลพื้นฐานด้วย Python', order_index: 1 },
  { lesson_id: 11, course_id: 7, title: 'Branching และ Pull Request', content_type: 'text', content_url: 'แยก branch ตาม feature เพื่อป้องกันผลกระทบต่อ branch หลักและทำ review ได้ง่าย', order_index: 1 },
];

const quizzes: QuizRow[] = [
  { quiz_id: 1, course_id: 1, title: 'แบบทดสอบพื้นฐาน HTML5 & CSS3', time_limit: 10, passing_score: 60 },
  { quiz_id: 2, course_id: 2, title: 'แบบทดสอบ TypeScript & Express API', time_limit: 15, passing_score: 60 },
  { quiz_id: 3, course_id: 3, title: 'แบบทดสอบ MySQL & Indexing', time_limit: 15, passing_score: 60 },
];

const questions: QuestionRow[] = [
  { question_id: 1, quiz_id: 1, question_text: 'แท็กใดใน HTML5 ใช้สำหรับเนื้อหาหลักของหน้าเว็บ?', question_type: 'multiple_choice', points: 1 },
  { question_id: 2, quiz_id: 1, question_text: 'คุณสมบัติ CSS ใดใช้จัดกึ่งกลางแนวนอนใน Flexbox?', question_type: 'multiple_choice', points: 1 },
  { question_id: 3, quiz_id: 2, question_text: 'HTTP Status Code ใดหมายถึงสร้างข้อมูลใหม่สำเร็จ?', question_type: 'multiple_choice', points: 1 },
  { question_id: 4, quiz_id: 2, question_text: 'ข้อใดคือประโยชน์หลักของ TypeScript?', question_type: 'multiple_choice', points: 1 },
  { question_id: 5, quiz_id: 3, question_text: 'คำสั่งใดช่วยเร่งความเร็วการค้นหาข้อมูลใน MySQL?', question_type: 'multiple_choice', points: 1 },
];

const options: OptionRow[] = [
  { option_id: 1, question_id: 1, option_text: '<main>', is_correct: 1 },
  { option_id: 2, question_id: 1, option_text: '<font>', is_correct: 0 },
  { option_id: 3, question_id: 1, option_text: '<marquee>', is_correct: 0 },
  { option_id: 4, question_id: 2, option_text: 'justify-content: center', is_correct: 1 },
  { option_id: 5, question_id: 2, option_text: 'text-decoration: center', is_correct: 0 },
  { option_id: 6, question_id: 2, option_text: 'font-weight: center', is_correct: 0 },
  { option_id: 7, question_id: 3, option_text: '201 Created', is_correct: 1 },
  { option_id: 8, question_id: 3, option_text: '404 Not Found', is_correct: 0 },
  { option_id: 9, question_id: 3, option_text: '500 Internal Server Error', is_correct: 0 },
  { option_id: 10, question_id: 4, option_text: 'ตรวจจับข้อผิดพลาดของชนิดข้อมูลตั้งแต่ตอนพัฒนา', is_correct: 1 },
  { option_id: 11, question_id: 4, option_text: 'แทนที่ฐานข้อมูล MySQL', is_correct: 0 },
  { option_id: 12, question_id: 4, option_text: 'ทำให้ไม่ต้องเขียน CSS', is_correct: 0 },
  { option_id: 13, question_id: 5, option_text: 'CREATE INDEX', is_correct: 1 },
  { option_id: 14, question_id: 5, option_text: 'DROP TABLE', is_correct: 0 },
  { option_id: 15, question_id: 5, option_text: 'TRUNCATE TABLE', is_correct: 0 },
];

const enrollments: EnrollmentRow[] = [
  { enrollment_id: 1, user_id: 5, course_id: 1, enrollment_date: daysAgo(14), progress_percentage: 100 },
  { enrollment_id: 2, user_id: 5, course_id: 2, enrollment_date: daysAgo(7), progress_percentage: 50 },
  { enrollment_id: 3, user_id: 6, course_id: 1, enrollment_date: daysAgo(5), progress_percentage: 67 },
];

const lessonProgress: LessonProgressRow[] = [
  { progress_id: 1, user_id: 5, lesson_id: 1, is_completed: 1, completed_at: daysAgo(13) },
  { progress_id: 2, user_id: 5, lesson_id: 2, is_completed: 1, completed_at: daysAgo(12) },
  { progress_id: 3, user_id: 5, lesson_id: 3, is_completed: 1, completed_at: daysAgo(11) },
  { progress_id: 4, user_id: 5, lesson_id: 4, is_completed: 1, completed_at: daysAgo(6) },
  { progress_id: 5, user_id: 6, lesson_id: 1, is_completed: 1, completed_at: daysAgo(4) },
  { progress_id: 6, user_id: 6, lesson_id: 2, is_completed: 1, completed_at: daysAgo(3) },
];

const quizAttempts: QuizAttemptRow[] = [
  { attempt_id: 1, user_id: 5, quiz_id: 1, score_obtained: 100, is_passed: 1, time_spent_seconds: 95, attempt_date: daysAgo(10) },
  { attempt_id: 2, user_id: 6, quiz_id: 1, score_obtained: 50, is_passed: 0, time_spent_seconds: 120, attempt_date: daysAgo(3) },
  { attempt_id: 3, user_id: 6, quiz_id: 1, score_obtained: 100, is_passed: 1, time_spent_seconds: 110, attempt_date: daysAgo(2) },
];

const studentAnswers: StudentAnswerRow[] = [];

const notifications: NotificationRow[] = [
  { noti_id: 1, user_id: 1, title: 'ยินดีต้อนรับสู่โหมด Mock Data', message: 'ระบบกำลังทำงานด้วยข้อมูลจำลองในหน่วยความจำ (In-Memory)', link: '/courses', is_read: 0, created_at: daysAgo(1) },
  { noti_id: 2, user_id: 5, title: 'สอบผ่านหลักสูตร HTML5 & CSS3', message: 'คุณได้รับใบประกาศนียบัตรแล้ว สามารถดาวน์โหลดได้ที่หน้าคอร์ส', link: '/courses/1', is_read: 0, created_at: daysAgo(10) },
  { noti_id: 3, user_id: 6, title: 'เปิดตัวคอร์สใหม่: Git & GitHub', message: 'เริ่มเรียนรู้การจัดการเวอร์ชันโค้ดได้แล้ววันนี้', link: '/courses/7', is_read: 0, created_at: daysAgo(9) },
];

const contactMessages: ContactMessageRow[] = [
  { message_id: 1, name: 'สมชาย ใจดี', email: 'somchai@example.com', subject: 'สอบถามการออกใบประกาศนียบัตร', message: 'หลังสอบผ่านแล้วสามารถเปิดใบประกาศ PDF ได้จากตรงไหนครับ?', status: 'unread', created_at: daysAgo(2), updated_at: daysAgo(2) },
];

let seq = {
  course: 7,
  lesson: 11,
  quiz: 3,
  question: 5,
  option: 15,
  enrollment: 3,
  progress: 6,
  attempt: 3,
  answer: 0,
  notification: 3,
  message: 1,
};

const norm = (sql: string) => sql.replace(/\s+/g, ' ').trim();
const okHeader = (insertId = 0, affectedRows = 1): ResultSetHeader =>
  ({ insertId, affectedRows, fieldCount: 0, info: '', serverStatus: 2, warningStatus: 0, changedRows: affectedRows } as ResultSetHeader);

async function runQuery(rawSql: string, params: unknown[] = []): Promise<[unknown, unknown[]]> {
  const sql = norm(rawSql);

  // schema.ts
  if (sql.startsWith('CREATE TABLE IF NOT EXISTS contact_messages') || sql.startsWith('UPDATE notifications SET link=')) {
    return [okHeader(0, 0), []];
  }

  // demoController.ts
  if (sql.startsWith('SELECT user_id,username,first_name,last_name,role,image FROM users WHERE username IN')) {
    const names = new Set(params.map(String));
    return [users.filter(u => names.has(u.username)).map(({ user_id, username, first_name, last_name, role, image }) => ({ user_id, username, first_name, last_name, role, image })), []];
  }
  if (sql.startsWith('SELECT user_id,username,first_name,last_name,role,image,email,created_at FROM users WHERE username IN')) {
    const id = Number(params[params.length - 1]);
    const names = new Set(params.slice(0, -1).map(String));
    return [users.filter(u => names.has(u.username) && u.user_id === id).map(({ user_id, username, first_name, last_name, role, image, email, created_at }) => ({ user_id, username, first_name, last_name, role, image, email, created_at })), []];
  }

  // courseController.ts
  if (sql.startsWith('SELECT COUNT(*) total FROM courses c JOIN users u ON u.user_id=c.instructor_id')) {
    let list = courses.map(c => ({ c, u: users.find(u => u.user_id === c.instructor_id) })).filter(x => x.u);
    let idx = 0;
    if (sql.includes('LIKE ?')) {
      const rx = likeToRegex(String(params[idx++] || ''));
      list = list.filter(({ c, u }) => rx.test([c.title, c.description, u!.first_name, u!.last_name].join(' ')));
    }
    if (sql.includes('c.category_id=?')) {
      const cat = Number(params[idx++]);
      list = list.filter(({ c }) => c.category_id === cat);
    }
    return [[{ total: list.length }], []];
  }
  if (sql.startsWith('SELECT c.*, cat.name category_name, u.first_name, u.last_name, u.image instructor_image FROM courses c JOIN users u ON u.user_id=c.instructor_id LEFT JOIN categories cat ON cat.category_id=c.category_id') && sql.includes('LIMIT ')) {
    let list = courses
      .map(c => ({ c, u: users.find(u => u.user_id === c.instructor_id), cat: categories.find(k => k.category_id === c.category_id) }))
      .filter(x => x.u);
    let idx = 0;
    if (sql.includes('LIKE ?')) {
      const rx = likeToRegex(String(params[idx++] || ''));
      list = list.filter(({ c, u }) => rx.test([c.title, c.description, u!.first_name, u!.last_name].join(' ')));
    }
    if (sql.includes('c.category_id=?')) {
      const cat = Number(params[idx++]);
      list = list.filter(({ c }) => c.category_id === cat);
    }
    list.sort((a, b) => b.c.course_id - a.c.course_id);
    const m = sql.match(/LIMIT (\d+) OFFSET (\d+)/);
    const limit = m ? Number(m[1]) : 9;
    const offset = m ? Number(m[2]) : 0;
    return [list.slice(offset, offset + limit).map(({ c, u, cat }) => ({
      ...c,
      category_name: cat?.name || null,
      first_name: u!.first_name,
      last_name: u!.last_name,
      instructor_image: u!.image,
    })), []];
  }
  if (sql === 'SELECT category_id,name FROM categories ORDER BY category_id') {
    return [[...categories].sort((a, b) => a.category_id - b.category_id), []];
  }
  if (sql === "SELECT user_id,username,first_name,last_name FROM users WHERE role IN ('admin','instructor') ORDER BY first_name") {
    return [users.filter(u => u.role === 'admin' || u.role === 'instructor').sort((a, b) => a.first_name.localeCompare(b.first_name)).map(({ user_id, username, first_name, last_name }) => ({ user_id, username, first_name, last_name })), []];
  }
  if (sql.includes('requester_role') && sql.includes('WHERE c.course_id=?')) {
    const reqUserId = Number(params[0]);
    const enrollUserId = Number(params[1]);
    const courseId = Number(params[2]);
    const c = courses.find(x => x.course_id === courseId);
    if (!c) return [[], []];
    const u = users.find(x => x.user_id === c.instructor_id);
    if (!u) return [[], []];
    const cat = categories.find(x => x.category_id === c.category_id);
    const reqUser = users.find(x => x.user_id === reqUserId);
    return [[{
      ...c,
      requester_role: reqUser?.role || null,
      enrolled: enrollments.some(e => e.user_id === enrollUserId && e.course_id === c.course_id) ? 1 : 0,
      category_name: cat?.name || null,
      first_name: u.first_name,
      last_name: u.last_name,
      instructor_image: u.image,
    }], []];
  }
  if (sql === 'SELECT * FROM lessons WHERE course_id=? ORDER BY order_index,lesson_id') {
    const courseId = Number(params[0]);
    return [lessons.filter(l => l.course_id === courseId).sort((a, b) => a.order_index - b.order_index || a.lesson_id - b.lesson_id), []];
  }
  if (sql.startsWith('SELECT q.*,EXISTS(SELECT 1 FROM quiz_attempts a WHERE a.quiz_id=q.quiz_id AND a.user_id=? AND a.is_passed=1) has_passed FROM quizzes q WHERE course_id=?')) {
    const userId = Number(params[0]);
    const courseId = Number(params[1]);
    const q = quizzes.filter(x => x.course_id === courseId).sort((a, b) => a.quiz_id - b.quiz_id)[0];
    if (!q) return [[], []];
    return [[{ ...q, has_passed: quizAttempts.some(a => a.quiz_id === q.quiz_id && a.user_id === userId && a.is_passed === 1) ? 1 : 0 }], []];
  }
  if (sql === 'SELECT p.lesson_id FROM user_lesson_progress p JOIN lessons l ON p.lesson_id=l.lesson_id WHERE p.user_id=? AND l.course_id=? AND p.is_completed=1') {
    const userId = Number(params[0]);
    const courseId = Number(params[1]);
    const courseLessonIds = new Set(lessons.filter(l => l.course_id === courseId).map(l => l.lesson_id));
    return [lessonProgress.filter(p => p.user_id === userId && p.is_completed === 1 && courseLessonIds.has(p.lesson_id)).map(p => ({ lesson_id: p.lesson_id })), []];
  }
  if (sql === 'SELECT * FROM quiz_attempts WHERE user_id=? AND quiz_id=? ORDER BY attempt_date DESC,attempt_id DESC LIMIT 1') {
    const userId = Number(params[0]);
    const quizId = Number(params[1]);
    const found = quizAttempts.filter(a => a.user_id === userId && a.quiz_id === quizId).sort((a, b) => b.attempt_date.localeCompare(a.attempt_date) || b.attempt_id - a.attempt_id);
    return [found.slice(0, 1), []];
  }
  if (sql.startsWith('SELECT c.*,cat.name category_name,e.enrollment_date,e.progress_percentage FROM enrollments e')) {
    const userId = Number(params[0]);
    return [enrollments
      .filter(e => e.user_id === userId)
      .sort((a, b) => b.enrollment_date.localeCompare(a.enrollment_date))
      .map(e => {
        const c = courses.find(x => x.course_id === e.course_id);
        const cat = c ? categories.find(x => x.category_id === c.category_id) : undefined;
        return c ? { ...c, category_name: cat?.name || null, enrollment_date: e.enrollment_date, progress_percentage: e.progress_percentage } : null;
      })
      .filter(Boolean), []];
  }
  if (sql === 'SELECT course_id FROM courses WHERE course_id=?') {
    const id = Number(params[0]);
    return [courses.filter(c => c.course_id === id).map(c => ({ course_id: c.course_id })), []];
  }
  if (sql === 'SELECT enrollment_id FROM enrollments WHERE user_id=? AND course_id=?') {
    const userId = Number(params[0]);
    const courseId = Number(params[1]);
    return [enrollments.filter(e => e.user_id === userId && e.course_id === courseId).map(e => ({ enrollment_id: e.enrollment_id })), []];
  }
  if (sql === 'INSERT INTO enrollments (user_id,course_id) VALUES (?,?)') {
    const id = ++seq.enrollment;
    enrollments.push({ enrollment_id: id, user_id: Number(params[0]), course_id: Number(params[1]), enrollment_date: nowIso(), progress_percentage: 0 });
    return [okHeader(id), []];
  }
  if (sql === 'SELECT COUNT(*) total FROM quiz_attempts a JOIN quizzes q ON q.quiz_id=a.quiz_id JOIN courses c ON c.course_id=q.course_id WHERE a.user_id=?') {
    const userId = Number(params[0]);
    return [[{ total: quizAttempts.filter(a => a.user_id === userId).length }], []];
  }
  if (sql.startsWith('SELECT a.*,q.title,q.passing_score,q.time_limit,c.title course_title,c.course_id FROM quiz_attempts a')) {
    const userId = Number(params[0]);
    const m = sql.match(/LIMIT (\d+) OFFSET (\d+)/);
    const limit = m ? Number(m[1]) : 10;
    const offset = m ? Number(m[2]) : 0;
    const rows = quizAttempts
      .filter(a => a.user_id === userId)
      .sort((a, b) => b.attempt_date.localeCompare(a.attempt_date) || b.attempt_id - a.attempt_id)
      .slice(offset, offset + limit)
      .map(a => {
        const q = quizzes.find(x => x.quiz_id === a.quiz_id);
        const c = q ? courses.find(x => x.course_id === q.course_id) : undefined;
        return { ...a, title: q?.title || '', passing_score: q?.passing_score || 60, time_limit: q?.time_limit || 0, course_title: c?.title || '', course_id: c?.course_id || 0 };
      });
    return [rows, []];
  }
  if (sql === 'SELECT role FROM users WHERE user_id=?') {
    const u = users.find(x => x.user_id === Number(params[0]));
    return [u ? [{ role: u.role }] : [], []];
  }
  if (sql === "SELECT user_id FROM users WHERE user_id=? AND role IN ('admin','instructor')") {
    const u = users.find(x => x.user_id === Number(params[0]) && (x.role === 'admin' || x.role === 'instructor'));
    return [u ? [{ user_id: u.user_id }] : [], []];
  }
  if (sql === 'INSERT INTO courses (title,description,price,instructor_id,category_id,thumbnail_url) VALUES (?,?,0,?,?,?)') {
    const id = ++seq.course;
    courses.push({
      course_id: id,
      title: String(params[0]),
      description: String(params[1]),
      price: 0,
      instructor_id: Number(params[2]),
      category_id: Number(params[3]),
      thumbnail_url: String(params[4] || 'pic_default.jpg'),
      created_at: nowIso(),
    });
    return [okHeader(id), []];
  }
  if (sql.startsWith('INSERT INTO notifications (user_id,title,message,link,is_read) SELECT')) {
    const instructor = Number(params[0]);
    const ownerTitle = String(params[1]);
    const otherTitle = String(params[2]);
    const ownerMsg = String(params[4]);
    const otherMsg = String(params[5]);
    const link = String(params[6]);
    for (const u of users) {
      notifications.push({
        noti_id: ++seq.notification,
        user_id: u.user_id,
        title: u.user_id === instructor ? ownerTitle : otherTitle,
        message: u.user_id === instructor ? ownerMsg : otherMsg,
        link,
        is_read: 0,
        created_at: nowIso(),
      });
    }
    return [okHeader(seq.notification, users.length), []];
  }
  if (sql === 'SELECT instructor_id,thumbnail_url FROM courses WHERE course_id=?') {
    const c = courses.find(x => x.course_id === Number(params[0]));
    return [c ? [{ instructor_id: c.instructor_id, thumbnail_url: c.thumbnail_url }] : [], []];
  }
  if (sql === 'UPDATE courses SET title=?,description=?,category_id=?,instructor_id=?,thumbnail_url=? WHERE course_id=?') {
    const c = courses.find(x => x.course_id === Number(params[5]));
    if (!c) return [okHeader(0, 0), []];
    c.title = String(params[0]);
    c.description = String(params[1]);
    c.category_id = Number(params[2]);
    c.instructor_id = Number(params[3]);
    c.thumbnail_url = String(params[4]);
    return [okHeader(0, 1), []];
  }
  if (sql === 'DELETE FROM enrollments WHERE course_id=?') {
    const courseId = Number(params[0]);
    const before = enrollments.length;
    for (let i = enrollments.length - 1; i >= 0; i--) if (enrollments[i].course_id === courseId) enrollments.splice(i, 1);
    return [okHeader(0, before - enrollments.length), []];
  }
  if (sql === 'DELETE FROM courses WHERE course_id=?') {
    const courseId = Number(params[0]);
    const idx = courses.findIndex(c => c.course_id === courseId);
    if (idx === -1) return [okHeader(0, 0), []];
    courses.splice(idx, 1);
    return [okHeader(0, 1), []];
  }

  // permissions.ts
  if (sql === 'SELECT u.role,c.instructor_id FROM users u JOIN courses c ON c.course_id=? WHERE u.user_id=?') {
    const c = courses.find(x => x.course_id === Number(params[0]));
    const u = users.find(x => x.user_id === Number(params[1]));
    return [c && u ? [{ role: u.role, instructor_id: c.instructor_id }] : [], []];
  }

  // learningController.ts
  if (sql === 'SELECT course_id FROM lessons WHERE lesson_id=?') {
    const l = lessons.find(x => x.lesson_id === Number(params[0]));
    return [l ? [{ course_id: l.course_id }] : [], []];
  }
  if (sql === 'SELECT progress_id,is_completed FROM user_lesson_progress WHERE user_id=? AND lesson_id=? LIMIT 1') {
    const p = lessonProgress.find(x => x.user_id === Number(params[0]) && x.lesson_id === Number(params[1]));
    return [p ? [{ progress_id: p.progress_id, is_completed: p.is_completed }] : [], []];
  }
  if (sql === 'UPDATE user_lesson_progress SET is_completed=?,completed_at=NOW() WHERE progress_id=?') {
    const p = lessonProgress.find(x => x.progress_id === Number(params[1]));
    if (!p) return [okHeader(0, 0), []];
    p.is_completed = Number(params[0]);
    p.completed_at = nowIso();
    return [okHeader(0, 1), []];
  }
  if (sql === 'INSERT INTO user_lesson_progress (user_id,lesson_id,is_completed,completed_at) VALUES (?,?,1,NOW())') {
    const id = ++seq.progress;
    lessonProgress.push({ progress_id: id, user_id: Number(params[0]), lesson_id: Number(params[1]), is_completed: 1, completed_at: nowIso() });
    return [okHeader(id), []];
  }
  if (sql.startsWith('SELECT COUNT(*) total, SUM(EXISTS(SELECT 1 FROM user_lesson_progress')) {
    const userId = Number(params[0]);
    const courseId = Number(params[1]);
    const courseLessons = lessons.filter(l => l.course_id === courseId);
    const completed = courseLessons.filter(l => lessonProgress.some(p => p.lesson_id === l.lesson_id && p.user_id === userId && p.is_completed === 1)).length;
    return [[{ total: courseLessons.length, completed }], []];
  }
  if (sql === 'UPDATE enrollments SET progress_percentage=? WHERE user_id=? AND course_id=?') {
    const e = enrollments.find(x => x.user_id === Number(params[1]) && x.course_id === Number(params[2]));
    if (!e) return [okHeader(0, 0), []];
    e.progress_percentage = Number(params[0]);
    return [okHeader(0, 1), []];
  }
  if (sql === 'UPDATE lessons SET title=?,content_type=?,content_url=?,order_index=? WHERE lesson_id=? AND course_id=?') {
    const l = lessons.find(x => x.lesson_id === Number(params[4]) && x.course_id === Number(params[5]));
    if (!l) return [okHeader(0, 0), []];
    l.title = String(params[0]);
    l.content_type = String(params[1]) as LessonRow['content_type'];
    l.content_url = String(params[2]);
    l.order_index = Number(params[3]);
    return [okHeader(0, 1), []];
  }
  if (sql === 'INSERT INTO lessons (course_id,title,content_type,content_url,order_index) VALUES (?,?,?,?,?)') {
    const id = ++seq.lesson;
    lessons.push({
      lesson_id: id,
      course_id: Number(params[0]),
      title: String(params[1]),
      content_type: String(params[2]) as LessonRow['content_type'],
      content_url: String(params[3]),
      order_index: Number(params[4]),
    });
    return [okHeader(id), []];
  }
  if (sql === 'DELETE FROM lessons WHERE lesson_id=? AND course_id=?') {
    const idx = lessons.findIndex(x => x.lesson_id === Number(params[0]) && x.course_id === Number(params[1]));
    if (idx === -1) return [okHeader(0, 0), []];
    lessons.splice(idx, 1);
    return [okHeader(0, 1), []];
  }
  if (sql === 'SELECT * FROM quizzes WHERE course_id=? ORDER BY quiz_id LIMIT 1' || sql === 'SELECT quiz_id FROM quizzes WHERE course_id=? ORDER BY quiz_id LIMIT 1') {
    const found = quizzes.filter(q => q.course_id === Number(params[0])).sort((a, b) => a.quiz_id - b.quiz_id).slice(0, 1);
    return [found, []];
  }
  if (sql === 'SELECT * FROM quizzes WHERE quiz_id=?') {
    return [quizzes.filter(q => q.quiz_id === Number(params[0])), []];
  }
  if (sql === 'SELECT question_id,quiz_id,question_text,question_type,points FROM questions WHERE quiz_id=? ORDER BY question_id') {
    return [questions.filter(q => q.quiz_id === Number(params[0])).sort((a, b) => a.question_id - b.question_id), []];
  }
  if (sql === 'SELECT question_id,points FROM questions WHERE quiz_id=? ORDER BY question_id') {
    return [questions.filter(q => q.quiz_id === Number(params[0])).sort((a, b) => a.question_id - b.question_id).map(q => ({ question_id: q.question_id, points: q.points })), []];
  }
  if (sql.startsWith('SELECT o.option_id,o.question_id,o.is_correct FROM question_options o JOIN questions q ON q.question_id=o.question_id WHERE q.quiz_id=?')) {
    const qIds = new Set(questions.filter(q => q.quiz_id === Number(params[0])).map(q => q.question_id));
    return [options.filter(o => qIds.has(o.question_id)).map(({ option_id, question_id, is_correct }) => ({ option_id, question_id, is_correct })), []];
  }
  if (sql.startsWith('SELECT o.option_id,o.question_id,o.option_text')) {
    const qIds = new Set(questions.filter(q => q.quiz_id === Number(params[0])).map(q => q.question_id));
    const includeCorrect = sql.includes('o.is_correct');
    const rows = options
      .filter(o => qIds.has(o.question_id))
      .sort((a, b) => a.question_id - b.question_id || a.option_id - b.option_id)
      .map(o => includeCorrect ? { ...o } : { option_id: o.option_id, question_id: o.question_id, option_text: o.option_text });
    return [rows, []];
  }
  if (sql === 'UPDATE quizzes SET title=?,time_limit=?,passing_score=? WHERE quiz_id=?') {
    const q = quizzes.find(x => x.quiz_id === Number(params[3]));
    if (!q) return [okHeader(0, 0), []];
    q.title = String(params[0]);
    q.time_limit = Number(params[1]);
    q.passing_score = Number(params[2]);
    return [okHeader(0, 1), []];
  }
  if (sql === 'INSERT INTO quizzes (course_id,title,time_limit,passing_score) VALUES (?,?,?,?)') {
    const id = ++seq.quiz;
    quizzes.push({ quiz_id: id, course_id: Number(params[0]), title: String(params[1]), time_limit: Number(params[2]), passing_score: Number(params[3]) });
    return [okHeader(id), []];
  }
  if (sql === 'DELETE FROM questions WHERE question_id=? AND quiz_id=?') {
    const qid = Number(params[0]);
    const idx = questions.findIndex(q => q.question_id === qid && q.quiz_id === Number(params[1]));
    if (idx === -1) return [okHeader(0, 0), []];
    questions.splice(idx, 1);
    for (let i = options.length - 1; i >= 0; i--) if (options[i].question_id === qid) options.splice(i, 1);
    return [okHeader(0, 1), []];
  }
  if (sql.startsWith('DELETE o FROM question_options o JOIN questions q ON q.question_id=o.question_id')) {
    const oid = Number(params[0]);
    const quizId = Number(params[1]);
    const qIds = new Set(questions.filter(q => q.quiz_id === quizId).map(q => q.question_id));
    const idx = options.findIndex(o => o.option_id === oid && qIds.has(o.question_id));
    if (idx === -1) return [okHeader(0, 0), []];
    options.splice(idx, 1);
    return [okHeader(0, 1), []];
  }
  if (sql === 'SELECT question_id FROM questions WHERE question_id=? AND quiz_id=?') {
    return [questions.filter(q => q.question_id === Number(params[0]) && q.quiz_id === Number(params[1])).map(q => ({ question_id: q.question_id })), []];
  }
  if (sql === 'UPDATE questions SET question_text=?,points=? WHERE question_id=?') {
    const q = questions.find(x => x.question_id === Number(params[2]));
    if (!q) return [okHeader(0, 0), []];
    q.question_text = String(params[0]);
    q.points = Number(params[1]);
    return [okHeader(0, 1), []];
  }
  if (sql === 'INSERT INTO questions (quiz_id,question_text,points) VALUES (?,?,?)') {
    const id = ++seq.question;
    questions.push({ question_id: id, quiz_id: Number(params[0]), question_text: String(params[1]), question_type: 'multiple_choice', points: Number(params[2]) });
    return [okHeader(id), []];
  }
  if (sql === 'UPDATE question_options SET option_text=?,is_correct=? WHERE option_id=? AND question_id=?') {
    const o = options.find(x => x.option_id === Number(params[2]) && x.question_id === Number(params[3]));
    if (!o) return [okHeader(0, 0), []];
    o.option_text = String(params[0]);
    o.is_correct = Number(params[1]);
    return [okHeader(0, 1), []];
  }
  if (sql === 'INSERT INTO question_options (question_id,option_text,is_correct) VALUES (?,?,?)') {
    const id = ++seq.option;
    options.push({ option_id: id, question_id: Number(params[0]), option_text: String(params[1]), is_correct: Number(params[2]) });
    return [okHeader(id), []];
  }
  if (sql === 'INSERT INTO quiz_attempts (user_id,quiz_id,score_obtained,is_passed,time_spent_seconds) VALUES (?,?,?,?,?)') {
    const id = ++seq.attempt;
    quizAttempts.push({
      attempt_id: id,
      user_id: Number(params[0]),
      quiz_id: Number(params[1]),
      score_obtained: Number(params[2]),
      is_passed: Number(params[3]),
      time_spent_seconds: Number(params[4]),
      attempt_date: nowIso(),
    });
    return [okHeader(id), []];
  }
  if (sql.startsWith('INSERT INTO student_answers (attempt_id,question_id,option_id,is_correct) VALUES ')) {
    for (let i = 0; i < params.length; i += 4) {
      studentAnswers.push({
        answer_id: ++seq.answer,
        attempt_id: Number(params[i]),
        question_id: Number(params[i + 1]),
        option_id: Number(params[i + 2]),
        is_correct: Number(params[i + 3]),
      });
    }
    return [okHeader(seq.answer, params.length / 4), []];
  }
  if (sql === 'UPDATE enrollments SET progress_percentage=100 WHERE user_id=? AND course_id=?') {
    const e = enrollments.find(x => x.user_id === Number(params[0]) && x.course_id === Number(params[1]));
    if (!e) return [okHeader(0, 0), []];
    e.progress_percentage = 100;
    return [okHeader(0, 1), []];
  }
  if (sql === 'SELECT q.*,c.title course_title FROM quizzes q JOIN courses c ON c.course_id=q.course_id WHERE q.course_id=? ORDER BY q.quiz_id LIMIT 1') {
    const q = quizzes.filter(x => x.course_id === Number(params[0])).sort((a, b) => a.quiz_id - b.quiz_id)[0];
    const c = q ? courses.find(x => x.course_id === q.course_id) : undefined;
    return [q && c ? [{ ...q, course_title: c.title }] : [], []];
  }
  if (sql.startsWith('SELECT a.user_id,u.username,u.first_name,u.last_name,u.image,a.score_obtained top_score')) {
    const quizId = Number(params[0]);
    const byUser = new Map<number, QuizAttemptRow[]>();
    for (const a of quizAttempts.filter(x => x.quiz_id === quizId)) {
      const list = byUser.get(a.user_id) || [];
      list.push(a);
      byUser.set(a.user_id, list);
    }
    const rows = [...byUser.entries()]
      .map(([userId, list]) => {
        const best = [...list].sort((a, b) => b.score_obtained - a.score_obtained || a.time_spent_seconds - b.time_spent_seconds || b.attempt_date.localeCompare(a.attempt_date) || b.attempt_id - a.attempt_id)[0];
        const hasPassed = list.some(a => a.is_passed === 1) ? 1 : 0;
        const lastAttemptDate = [...list].sort((a, b) => b.attempt_date.localeCompare(a.attempt_date))[0].attempt_date;
        const u = users.find(x => x.user_id === userId);
        return u ? {
          user_id: userId,
          username: u.username,
          first_name: u.first_name,
          last_name: u.last_name,
          image: u.image,
          top_score: best.score_obtained,
          best_time: best.time_spent_seconds,
          has_passed: hasPassed,
          last_attempt_date: lastAttemptDate,
        } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.top_score - a.top_score || a.best_time - b.best_time || a.last_attempt_date.localeCompare(b.last_attempt_date) || a.user_id - b.user_id)
      .slice(0, 10);
    return [rows, []];
  }
  if (sql.startsWith('SELECT u.first_name,u.last_name,u.role,c.title,(SELECT a.attempt_date FROM quiz_attempts')) {
    const courseId = Number(params[0]);
    const userId = Number(params[1]);
    const c = courses.find(x => x.course_id === courseId);
    const u = users.find(x => x.user_id === userId);
    if (!c || !u) return [[], []];
    const qIds = new Set(quizzes.filter(q => q.course_id === courseId).map(q => q.quiz_id));
    const passed = quizAttempts
      .filter(a => a.user_id === userId && a.is_passed === 1 && qIds.has(a.quiz_id))
      .sort((a, b) => b.attempt_date.localeCompare(a.attempt_date))[0];
    return [[{ first_name: u.first_name, last_name: u.last_name, role: u.role, title: c.title, passed_at: passed?.attempt_date || null }], []];
  }

  // userController.ts
  if (sql === 'SELECT user_id,username,first_name,last_name,email,image,role,created_at FROM users WHERE user_id=?') {
    const u = users.find(x => x.user_id === Number(params[0]));
    return [u ? [{ user_id: u.user_id, username: u.username, first_name: u.first_name, last_name: u.last_name, email: u.email, image: u.image, role: u.role, created_at: u.created_at }] : [], []];
  }
  if (sql === 'SELECT user_id FROM users WHERE email=? AND user_id<>?') {
    const email = String(params[0]).toLowerCase();
    const id = Number(params[1]);
    return [users.filter(u => u.email.toLowerCase() === email && u.user_id !== id).map(u => ({ user_id: u.user_id })), []];
  }
  if (sql === 'SELECT image,password_hash FROM users WHERE user_id=?') {
    const u = users.find(x => x.user_id === Number(params[0]));
    return [u ? [{ image: u.image, password_hash: u.password_hash }] : [], []];
  }
  if (sql === 'UPDATE users SET first_name=?,last_name=?,email=?,image=?,password_hash=? WHERE user_id=?') {
    const u = users.find(x => x.user_id === Number(params[5]));
    if (!u) return [okHeader(0, 0), []];
    u.first_name = String(params[0]);
    u.last_name = String(params[1]);
    u.email = String(params[2]);
    u.image = String(params[3]);
    u.password_hash = String(params[4]);
    return [okHeader(0, 1), []];
  }
  if (sql === 'SELECT COUNT(*) n FROM enrollments WHERE user_id=?') {
    return [[{ n: enrollments.filter(e => e.user_id === Number(params[0])).length }], []];
  }
  if (sql === 'SELECT COUNT(DISTINCT quiz_id) n FROM quiz_attempts WHERE user_id=? AND is_passed=1') {
    const distinct = new Set(quizAttempts.filter(a => a.user_id === Number(params[0]) && a.is_passed === 1).map(a => a.quiz_id));
    return [[{ n: distinct.size }], []];
  }
  if (sql.startsWith('SELECT a.*,q.title quiz_title,c.title course_title FROM quiz_attempts a')) {
    const latest = quizAttempts
      .filter(a => a.user_id === Number(params[0]))
      .sort((a, b) => b.attempt_date.localeCompare(a.attempt_date) || b.attempt_id - a.attempt_id)[0];
    if (!latest) return [[], []];
    const q = quizzes.find(x => x.quiz_id === latest.quiz_id);
    const c = q ? courses.find(x => x.course_id === q.course_id) : undefined;
    return [[{ ...latest, quiz_title: q?.title || '', course_title: c?.title || '' }], []];
  }
  if (sql === 'SELECT COUNT(*) total,COALESCE(SUM(is_read=0),0) unread FROM notifications WHERE user_id=?') {
    const list = notifications.filter(n => n.user_id === Number(params[0]));
    return [[{ total: list.length, unread: list.filter(n => n.is_read === 0).length }], []];
  }
  if (sql.startsWith('SELECT noti_id,title,message,link,is_read,created_at FROM notifications WHERE user_id=?')) {
    const m = sql.match(/LIMIT (\d+) OFFSET (\d+)/);
    const limit = m ? Number(m[1]) : 10;
    const offset = m ? Number(m[2]) : 0;
    const rows = notifications
      .filter(n => n.user_id === Number(params[0]))
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.noti_id - a.noti_id)
      .slice(offset, offset + limit)
      .map(({ noti_id, title, message, link, is_read, created_at }) => ({ noti_id, title, message, link, is_read, created_at }));
    return [rows, []];
  }
  if (sql === 'UPDATE notifications SET is_read=1 WHERE user_id=? AND is_read=0') {
    let changed = 0;
    for (const n of notifications) if (n.user_id === Number(params[0]) && n.is_read === 0) { n.is_read = 1; changed++; }
    return [okHeader(0, changed), []];
  }
  if (sql === 'SELECT * FROM notifications WHERE noti_id=? AND user_id=?') {
    return [notifications.filter(n => n.noti_id === Number(params[0]) && n.user_id === Number(params[1])), []];
  }
  if (sql === 'UPDATE notifications SET is_read=1 WHERE noti_id=? AND user_id=?') {
    const n = notifications.find(x => x.noti_id === Number(params[0]) && x.user_id === Number(params[1]));
    if (!n) return [okHeader(0, 0), []];
    n.is_read = 1;
    return [okHeader(0, 1), []];
  }

  // contactController.ts
  if (sql === 'INSERT INTO contact_messages (name,email,subject,message) VALUES (?,?,?,?)') {
    const id = ++seq.message;
    const ts = nowIso();
    contactMessages.push({
      message_id: id,
      name: String(params[0]),
      email: String(params[1]),
      subject: String(params[2]),
      message: String(params[3]),
      status: 'unread',
      created_at: ts,
      updated_at: ts,
    });
    return [okHeader(id), []];
  }
  if (sql.startsWith('SELECT COUNT(*) total FROM contact_messages')) {
    let list = [...contactMessages];
    let idx = 0;
    if (sql.includes('status=?')) {
      const status = String(params[idx++]);
      list = list.filter(m => m.status === status);
    }
    if (sql.includes('LIKE ?')) {
      const rx = likeToRegex(String(params[idx++] || ''));
      list = list.filter(m => rx.test(m.name) || rx.test(m.email) || rx.test(m.subject));
    }
    return [[{ total: list.length }], []];
  }
  if (sql.startsWith('SELECT message_id,name,email,subject,status,created_at FROM contact_messages')) {
    let list = [...contactMessages];
    let idx = 0;
    if (sql.includes('status=?')) {
      const status = String(params[idx++]);
      list = list.filter(m => m.status === status);
    }
    if (sql.includes('LIKE ?')) {
      const rx = likeToRegex(String(params[idx++] || ''));
      list = list.filter(m => rx.test(m.name) || rx.test(m.email) || rx.test(m.subject));
    }
    const m = sql.match(/LIMIT (\d+) OFFSET (\d+)/);
    const limit = m ? Number(m[1]) : 20;
    const offset = m ? Number(m[2]) : 0;
    const rows = list
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.message_id - a.message_id)
      .slice(offset, offset + limit)
      .map(({ message_id, name, email, subject, status, created_at }) => ({ message_id, name, email, subject, status, created_at }));
    return [rows, []];
  }
  if (sql === "SELECT COUNT(*) total,SUM(status='unread') unread,SUM(status='resolved') resolved FROM contact_messages") {
    return [[{
      total: contactMessages.length,
      unread: contactMessages.filter(m => m.status === 'unread').length,
      resolved: contactMessages.filter(m => m.status === 'resolved').length,
    }], []];
  }
  if (sql === 'SELECT * FROM contact_messages WHERE message_id=?') {
    return [contactMessages.filter(m => m.message_id === Number(params[0])), []];
  }
  if (sql === 'UPDATE contact_messages SET status=? WHERE message_id=?') {
    const msg = contactMessages.find(m => m.message_id === Number(params[1]));
    if (!msg) return [okHeader(0, 0), []];
    msg.status = String(params[0]) as MessageStatus;
    msg.updated_at = nowIso();
    return [okHeader(0, 1), []];
  }

  console.warn('[mockDb] Unhandled SQL:', sql);
  return [[] as RowDataPacket[], []];
}

const mockConnection = {
  query: (sql: string, params?: unknown[]) => runQuery(sql, params),
  execute: (sql: string, params?: unknown[]) => runQuery(sql, params),
  beginTransaction: async () => {},
  commit: async () => {},
  rollback: async () => {},
  release: () => {},
} as unknown as PoolConnection;

export const mockDb = {
  query: (sql: string, params?: unknown[]) => runQuery(sql, params),
  execute: (sql: string, params?: unknown[]) => runQuery(sql, params),
  getConnection: async () => mockConnection,
} as unknown as Pool;
