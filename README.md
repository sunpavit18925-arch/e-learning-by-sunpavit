# E-Learning by Sunpavit

ระบบเรียนออนไลน์ แยกซอร์สโค้ดเป็น 2 เวอร์ชัน แต่ละโฟลเดอร์มีคู่มือติดตั้งและรันของตัวเอง

| เวอร์ชัน | เทคโนโลยี | คู่มือ |
| --- | --- | --- |
| PHP | PHP, PDO, MySQL/MariaDB, TCPDF | [project-php/README.md](./project-php/README.md) |
| TypeScript | React บน Next.js, Express, Node.js API, MySQL/MariaDB | [project-typescript-react-express-nodejs-api/README.md](./project-typescript-react-express-nodejs-api/README.md) |

## โครงสร้าง

```text
e-learning-by-sunpavit/
├── README.md
├── project-php/
│   ├── README.md
│   ├── index.php
│   ├── connection/
│   ├── database/
│   ├── css/
│   ├── image/
│   ├── uploads/
│   └── TCPDF-main/
└── project-typescript-react-express-nodejs-api/
    ├── README.md
    ├── backend/
    ├── frontend/
    ├── database/
    └── scripts/
```

ทั้งสองเวอร์ชันมีหน้าแรก รายการคอร์ส บทเรียน แบบทดสอบ คะแนน ประวัติการเรียน โปรไฟล์ การแจ้งเตือน และใบประกาศ โดยรูปภาพและไฟล์ตั้งค่าที่ใช้รันอยู่ภายในแต่ละโปรเจกต์ ฐานข้อมูลของทั้งสองเวอร์ชันแยกกันและไม่ซิงก์ข้อมูลอัตโนมัติ

## ดาวน์โหลด

```sh
git clone https://github.com/sunpavit18925-arch/e-learning-by-sunpavit.git
cd e-learning-by-sunpavit
```

เลือกทำตามคู่มือของเวอร์ชันที่ต้องการ ไม่จำเป็นต้องรันทั้งสองเวอร์ชันพร้อมกัน ไฟล์ส่งออกฐานข้อมูล `elearning_db.sql`, รหัสผ่าน, `.env` และข้อมูล MariaDB เฉพาะเครื่องไม่รวมอยู่ใน Git ต้องเตรียม SQL ของระบบก่อนติดตั้งครั้งแรก

หากใช้ working copy เดิมที่ `C:\xampp\htdocs\e-learning` เวอร์ชัน PHP เปลี่ยน URL เป็น `http://localhost/e-learning/project-php/` และเวอร์ชัน TypeScript เปลี่ยนชื่อโฟลเดอร์จาก `same-project-typescript-react-express-nodejs-api` เป็น `project-typescript-react-express-nodejs-api`
