# E-Learning — เวอร์ชัน TypeScript / React / Express / Node.js API

ระบบเรียนออนไลน์ที่อ้างอิงหน้าจอ ข้อความ และโครงสร้างข้อมูลของเวอร์ชัน PHP หน้าบ้านใช้ React บน Next.js App Router ส่วน API ใช้ Express บน Node.js เขียนด้วย TypeScript และเก็บข้อมูลใน MySQL/MariaDB

[กลับหน้าเลือกเวอร์ชัน](../README.md) · [คู่มือเวอร์ชัน PHP](../project-php/README.md)

## ติดตั้งครั้งแรก

เตรียม Node.js 20.9 ขึ้นไปพร้อม npm (เครื่องที่ตรวจสอบใช้ Node.js 24) และ XAMPP MariaDB ที่ `C:\xampp\mysql\bin` สำหรับคำสั่งเริ่มฐานข้อมูลอัตโนมัติบน Windows จากโฟลเดอร์หลักของ repo เปิด PowerShell:

```powershell
cd project-typescript-react-express-nodejs-api
npm run install:all
Copy-Item backend/.env.example backend/.env
```

หากมี `backend/.env` อยู่แล้วให้แก้ไฟล์เดิมโดยไม่คัดลอกทับ ตั้ง `JWT_SECRET` เป็นข้อความสุ่มยาว เช่นสร้างด้วย `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` แล้วนำค่าที่ได้ใส่ใน `.env` จากนั้นเตรียมไฟล์ฐานข้อมูลของระบบไว้ที่ `database/elearning_db.sql` ไฟล์ SQL ไม่รวมอยู่ใน repo

ค่าเริ่มต้นของ `backend/.env.example` ใช้ฐานข้อมูล `elearning_tsx` ที่ `127.0.0.1:3308` และหน้าเว็บพอร์ต 3000 หาก XAMPP อยู่ตำแหน่งอื่น ให้กำหนด `$env:MYSQL_BIN = 'D:\xampp\mysql\bin'` ให้ตรงกับเครื่อง

## เริ่มใช้งาน

รันจากโฟลเดอร์ `project-typescript-react-express-nodejs-api`:

```sh
npm run dev
```

เปิด [หน้าเว็บ](http://localhost:3000) โดย Express API ทำงานที่ `http://localhost:4000` หากมี terminal เดิมเปิดเว็บอยู่ ให้หยุดด้วย Ctrl+C ก่อนเริ่มซ้ำเพื่อไม่ให้พอร์ตชนกัน คำสั่งนี้เริ่มฐานข้อมูลเป็น process แยก ซึ่งอาจยังทำงานหลังหยุดหน้าเว็บและ API

คำสั่ง `npm run dev` จะเริ่ม MariaDB ที่ `127.0.0.1:3308` โดยใช้โฟลเดอร์ `.local-db` ของโปรเจกต์นี้เท่านั้น ถ้ายังไม่มีฐานข้อมูล `elearning_tsx` สคริปต์จะนำเข้า `database/elearning_db.sql` ครั้งแรก และจะไม่ทับข้อมูลหลังจากนั้น ฐานข้อมูลนี้เป็นสำเนาแยกจากระบบ PHP เดิม การแก้ไขข้อมูลจึงไม่ซิงก์กลับไปยังระบบเดิม

หากมี MySQL/MariaDB ที่จัดการเองอยู่แล้ว ให้นำเข้า SQL ลงฐานข้อมูลที่แยกไว้ ตั้ง `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` ใน `backend/.env` แล้วเปิดสอง terminal จากโฟลเดอร์โปรเจกต์นี้ด้วย `npm run dev --prefix backend` และ `npm run dev --prefix frontend` วิธีนี้ไม่เรียกสคริปต์เริ่ม MariaDB ของ Windows

ไฟล์ SQL, `.env` และข้อมูล MariaDB ภายในเครื่องถูกละเว้นจาก Git ไฟล์รูปที่อัปโหลดใหม่เก็บใน `backend/uploads` ส่วนรูปเดิมอ่านจากสำเนาใน `backend/assets/uploads` และ `backend/assets/image` ไม่ต้องใช้ไฟล์จากโฟลเดอร์ PHP

## โครงสร้าง

| พาธ | หน้าที่ |
| --- | --- |
| `frontend/src/app/` | หน้า Next.js และ layout ร่วม |
| `frontend/src/components/` | ส่วนประกอบหน้าเว็บ React |
| `frontend/src/services/` | เรียก API และโหลดข้อมูลแบบแบ่งหน้า |
| `backend/src/` | Express API, controllers, middleware และฐานข้อมูล |
| `backend/assets/` | ภาพประกอบและภาพเดิมที่ใช้ภายในเวอร์ชันนี้ |
| `backend/uploads/` | ภาพอัปโหลดใหม่เฉพาะเครื่อง ไม่รวมใน Git |
| `database/` | ไฟล์ SQL เฉพาะเครื่องและรายการ performance indexes |
| `scripts/` | เริ่มฐานข้อมูล เพิ่ม index และตรวจหน้าเว็บ |

## Build

```sh
npm run build
```

เมื่อเตรียมฐานข้อมูลและ `.env` แล้ว เปิดสอง terminal จากโฟลเดอร์โปรเจกต์นี้เพื่อรันผล build:

```sh
npm start --prefix backend
```

```sh
npm start --prefix frontend
```

หน้าเว็บใช้พอร์ต 3000 และส่ง `/api`, `/uploads`, `/image` ไปยัง Express ที่พอร์ต 4000 ตั้ง `BACKEND_URL` ก่อน build หาก API ใช้ที่อยู่อื่น และตั้ง `WEB_ORIGIN` ใน backend ให้ตรงกับที่อยู่หน้าเว็บ

## ขอบเขต

มีหน้าแรก คอร์ส ค้นหาและกรองหมวดหมู่ สมัครสมาชิก เข้าสู่ระบบ บทเรียนและความคืบหน้า แบบทดสอบ ประวัติ คะแนน ใบประกาศ PDF โปรไฟล์ การแจ้งเตือน และหน้าจัดการคอร์ส บทเรียนและแบบทดสอบตามสิทธิ์

ข้อมูล SQL ที่ได้รับอ้างถึงรูปปกคอร์สและรูปโปรไฟล์บางไฟล์ที่ไม่มีอยู่ในโฟลเดอร์ไฟล์เดิม จึงแสดงภาพสำรองเหมือนเงื่อนไขของระบบเดิมจนกว่าจะได้รับไฟล์รูปเหล่านั้น ใบประกาศสร้างด้วย PDFKit จึงอาจจัดหน้าไม่ตรงกับ TCPDF ทุกพิกเซล หน้าติดต่อบันทึกข้อความลงตาราง contact_messages จริง และผู้ดูแลระบบอ่านได้ที่ /admin/messages โดยยังไม่มีการส่งอีเมลอัตโนมัติ

## บัญชีทดสอบตามบทบาท

ใช้ปุ่ม **เลือกบทบาททดสอบ** หรือเปิด `/demo-roles` แทนหน้าล็อกอิน/ลงทะเบียน เลือก `sunpavit` สำหรับผู้ดูแลระบบ, บัญชี `teacher_*` สำหรับผู้สอน หรือ `poppapon` / `sunpawit` สำหรับผู้เรียน ระบบจะสร้างเซสชันด้วยสิทธิ์ของบัญชีที่เลือก และสลับบัญชีได้จากเมนู **เปลี่ยนบทบาททดสอบ**

ตั้ง `DEMO_MODE=true` ใน `backend/.env` เพื่อเปิดการเลือกบัญชีโดยไม่ใช้รหัสผ่าน ตัวอย่าง `.env` เปิดโหมดนี้ไว้สำหรับทดสอบในเครื่อง บัญชีข้างต้นต้องมีอยู่ใน SQL ที่นำเข้า การเรียนและการแก้ข้อมูลจะถูกบันทึกในฐานข้อมูลสำเนา `elearning_tsx` ใช้ `DEMO_MODE=false` เมื่อนำไปใช้งานที่ไม่ต้องการให้เลือกบัญชีโดยไม่ยืนยันรหัสผ่าน


## ข้อความติดต่อ

ผู้เข้าชม ผู้เรียน และผู้สอนส่งข้อความได้ที่ `/contact` ข้อมูลจะถูกบันทึกลงฐานข้อมูลก่อนแสดงผลสำเร็จ ผู้ดูแลระบบมีเมนู **ข้อความติดต่อ** ที่ `/admin/messages` สำหรับค้นหา เปิดอ่าน กรองสถานะ และทำเครื่องหมายว่าดำเนินการแล้ว หน้าและ API นี้ตรวจสิทธิ์ admin ทั้งคู่ ตาราง `contact_messages` สร้างเพิ่มอัตโนมัติเมื่อ backend เริ่มทำงาน โดยไม่ลบข้อมูลเดิม

## โหมดสว่างและโหมดมืด

สลับธีมด้วยไอคอนพระจันทร์/ดวงอาทิตย์บนเมนูได้ทั้งหน้าจอคอมพิวเตอร์และมือถือ ธีมที่เลือกบันทึกไว้ในเบราว์เซอร์และใช้ต่อเมื่อเปลี่ยนหน้าหรือเปิดใหม่ หากยังไม่ได้เลือก เว็บจะใช้ค่าตามระบบของอุปกรณ์

## หน้าเว็บ Next.js

หน้าบ้านใช้ App Router โดยแต่ละ URL มีไฟล์ `page.tsx` ของตัวเองใน `frontend/src/app` ใช้ `next/link` สำหรับการนำทาง และเก็บสถานะบัญชีใน layout ร่วมกัน

| หน้า | URL | ไฟล์หน้าจอ |
| --- | --- | --- |
| คอร์สทั้งหมด | `/courses` | `frontend/src/app/courses/page.tsx` |
| รายละเอียดคอร์ส | `/courses/16` | `frontend/src/app/courses/[id]/page.tsx` |
| ติดต่อ | `/contact` | `frontend/src/app/contact/page.tsx` |
| โปรไฟล์ | `/profile` | `frontend/src/app/profile/page.tsx` |
| ข้อความของผู้ดูแล | `/admin/messages` | `frontend/src/app/admin/messages/page.tsx` |

URL ของ Next.js ไม่ต้องมีนามสกุลไฟล์ `.tsx` ชื่อ URL เก่าใช้เฉพาะ redirect ใน `next.config.ts` สำหรับ bookmark เดิมเท่านั้น ไม่มีการประมวลผล PHP ในโปรเจกต์ใหม่นี้

## การแบ่งหน้าและการตรวจประสิทธิภาพ

API `/api/courses`, `/api/history` และ `/api/notifications` ส่งผลลัพธ์เป็น `{items,total,page,pageSize,totalPages}` โดยรับ `page` และ `limit` (สูงสุด 50 รายการต่อหน้า) การแจ้งเตือนมี `unread` ของผู้ใช้ทั้งหมดเพิ่มเติม ส่วนคอร์สรับ `search` และ `category` สำหรับค้นหาและกรองจากฐานข้อมูล หน้าแรกขอเพียง 6 คอร์ส และเมนูแจ้งเตือนขอ 5 รายการล่าสุด

เพิ่ม index หลังนำเข้าฐานข้อมูลด้วย `npm run db:indexes` จากโฟลเดอร์นี้ สคริปต์อ่าน `database/performance-indexes.json` ภายในโปรเจกต์ ใช้ `backend/.env` และข้าม index ที่มีคอลัมน์ครอบคลุมอยู่แล้ว สำหรับฐานข้อมูล PHP ดู[คู่มือ PHP](../project-php/README.md) ทั้งสองสคริปต์เพิ่มเฉพาะ index และไม่แก้ไขแถวข้อมูล

ตรวจ regression ของ API ด้วย `npm test --prefix backend` และตรวจ PHP ด้วย `php tests/php-performance.php` จากโฟลเดอร์โปรเจกต์ PHP ชุดทดสอบสร้างฐานข้อมูลชั่วคราวจากโครงสร้างตาราง แล้วลบทิ้งเมื่อจบ โดยไม่เขียนข้อมูลทดสอบลงฐานข้อมูลแอป ต้องใช้บัญชีที่สร้างฐานข้อมูลทดสอบได้ สำหรับ PHP กำหนดการเชื่อมต่อทดสอบผ่าน `TEST_DB_HOST`, `TEST_DB_PORT`, `TEST_DB_NAME`, `TEST_DB_USER`, `TEST_DB_PASSWORD` ได้

เมื่อเปิดเว็บอยู่แล้ว ใช้ `node scripts/smoke-browser.cjs` ตรวจการแบ่งหน้า ค้นหา ข้อสอบ และการอัปเดตสถานะบทเรียนด้วย Chrome แบบ headless สคริปต์ใช้โปรไฟล์เบราว์เซอร์แยกและจำลองการบันทึกสถานะบทเรียนเพื่อไม่เปลี่ยนข้อมูลแอป กำหนด Chrome ผ่าน `CHROME_PATH` และ URL ผ่าน `SMOKE_URL` ได้
