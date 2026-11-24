# E-Learning — เวอร์ชัน PHP

ระบบเรียนออนไลน์ด้วย PHP และฐานข้อมูล MySQL/MariaDB เชื่อมต่อผ่าน PDO หน้าเว็บใช้ HTML, CSS และ JavaScript พร้อม TCPDF สำหรับสร้างใบประกาศ PDF

[กลับหน้าเลือกเวอร์ชัน](../README.md) · [คู่มือเวอร์ชัน TypeScript](../project-typescript-react-express-nodejs-api/README.md)

## ความสามารถ

- สมัครสมาชิก เข้าสู่ระบบ แก้ไขโปรไฟล์ และแยกสิทธิ์ผู้ดูแล ผู้สอน ผู้เรียน
- ค้นหาคอร์ส ลงทะเบียนเรียน และติดตามความคืบหน้าบทเรียน
- ทำแบบทดสอบ ดูคะแนน ประวัติการสอบ และกระดานคะแนน
- สร้างใบประกาศ PDF และอ่านการแจ้งเตือน
- จัดการคอร์ส บทเรียน และแบบทดสอบตามสิทธิ์

หน้าติดต่อของ PHP ตรวจข้อมูลและแสดงผลสำเร็จ แต่ยังไม่บันทึกข้อความหรือส่งอีเมล

## สิ่งที่ต้องเตรียม

- PHP 8.0 ขึ้นไป พร้อมส่วนขยาย `pdo_mysql`, `mbstring` และ `gd`
- Apache และ MySQL/MariaDB เช่นชุด XAMPP
- ไฟล์ฐานข้อมูล `elearning_db.sql` ของระบบ ซึ่งไม่รวมใน repo เพราะมีข้อมูลผู้ใช้

## ติดตั้งบน XAMPP

1. วาง repo ใน `C:\xampp\htdocs\e-learning-by-sunpavit` แล้วเปิด Apache กับ MySQL ใน XAMPP Control Panel
2. เปิด `http://localhost/phpmyadmin/` สร้างฐานข้อมูล `elearning_db` โดยใช้ `utf8mb4` แล้วนำเข้าไฟล์ `elearning_db.sql` ที่เตรียมไว้
3. เข้าโฟลเดอร์ PHP แล้วสร้างไฟล์ตั้งค่าเฉพาะเครื่อง หากมี `connection.local.php` อยู่แล้ว ให้แก้ไฟล์นั้นโดยไม่คัดลอกทับ

```powershell
cd C:\xampp\htdocs\e-learning-by-sunpavit\project-php
Copy-Item connection/connection.local.example.php connection/connection.local.php
```

แก้ `connection/connection.local.php` ให้ตรงกับฐานข้อมูลที่นำเข้า ค่าเริ่มต้นตัวอย่างใช้ `127.0.0.1:3306`, ฐานข้อมูล `elearning_db`, ผู้ใช้ `root` และรหัสผ่านว่าง ไฟล์นี้ถูกละเว้นจาก Git

ตั้งผ่าน environment variables ได้ด้วย `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` โดยค่าจาก environment มีลำดับก่อนค่าจากไฟล์เฉพาะเครื่อง

เปิด [หน้าแรก PHP](http://localhost/e-learning-by-sunpavit/project-php/) หากชื่อโฟลเดอร์ repo เป็น `e-learning` ให้ใช้ `http://localhost/e-learning/project-php/` แทน

สำหรับพัฒนา สามารถรันจากโฟลเดอร์ `project-php` ด้วย PHP โดยตรง:

```sh
php -S 127.0.0.1:8080
```

เปิด `http://127.0.0.1:8080/` โดย MySQL/MariaDB ต้องทำงานและตั้งค่าการเชื่อมต่อแล้ว ไม่ต้องติดตั้ง Node.js เพื่อรันเวอร์ชันนี้

## โครงสร้าง

| พาธ | หน้าที่ |
| --- | --- |
| `index.php`, `courses_all.php`, `courses.php` | หน้าแรก รายการคอร์ส และรายละเอียดคอร์ส |
| `connection/` | การเชื่อมต่อ PDO และตัวอย่างค่าฐานข้อมูล |
| `includes/` | ฟังก์ชันร่วม การแบ่งหน้า และประมวลผลข้อสอบ |
| `css/`, `js/`, `image/` | รูปแบบหน้าเว็บ สคริปต์ และภาพประกอบ |
| `uploads/` | รูปปกคอร์สและรูปโปรไฟล์ ต้องอนุญาตให้ PHP เขียนไฟล์ |
| `TCPDF-main/` | ไลบรารีสร้าง PDF พร้อมใบอนุญาตของไลบรารี |
| `database/performance-indexes.json` | รายการ index สำหรับฐานข้อมูล PHP |
| `scripts/`, `tests/` | เพิ่ม index และตรวจ regression |
| `legacy_backup/` | สำเนาโค้ดเก่าเพื่ออ้างอิง |

โค้ดและภาพประกอบที่จำเป็นอยู่ในโฟลเดอร์นี้ ไม่อ้างอิงไฟล์ในเวอร์ชัน TypeScript รูปภาพที่ไม่มีในชุดไฟล์เดิมจะแสดงภาพสำรองตามเงื่อนไขของแต่ละหน้า

## ตรวจสอบและเพิ่ม index

รันจากโฟลเดอร์ `project-php` เพื่อดู index ที่ยังขาด แล้วใช้ `--apply` เมื่อต้องการเพิ่มจริง สคริปต์เพิ่มเฉพาะ index และไม่แก้แถวข้อมูล

```sh
php scripts/migrate-performance.php
php scripts/migrate-performance.php --apply
```

ชุดทดสอบต้องใช้ฐานข้อมูลที่มีโครงสร้างตารางของระบบและบัญชีที่สร้าง/ลบฐานข้อมูลทดสอบได้ กำหนดการเชื่อมต่อก่อนรัน ตัวอย่าง PowerShell:

```powershell
$env:TEST_DB_HOST = '127.0.0.1'
$env:TEST_DB_PORT = '3306'
$env:TEST_DB_NAME = 'elearning_db'
$env:TEST_DB_USER = 'root'
$env:TEST_DB_PASSWORD = ''
php tests/php-performance.php
```

การทดสอบคัดลอกเฉพาะโครงสร้างตารางไปยังฐานข้อมูลชั่วคราว แล้วลบทิ้งเมื่อจบ โดยไม่เขียนข้อมูลทดสอบลงฐานข้อมูลแอป หากไม่ตั้ง `TEST_DB_*` ชุดทดสอบเดิมจะใช้ `127.0.0.1:3308` และ `elearning_tsx`
