# คู่มือ Deploy: Vercel (Frontend) + Render (Backend)

โครงสร้างที่ใช้งานสำหรับ Deploy:
- **Frontend (Next.js 15)**: `project-typescript-react-express-nodejs-api/frontend` → **Vercel**
- **Backend (Express + TypeScript + MySQL)**: `project-typescript-react-express-nodejs-api/backend` → **Render**
- **Database (MySQL / MariaDB)**: ใช้ Cloud MySQL เช่น Aiven, TiDB Cloud, Railway หรือ Host ที่มี MySQL

---

## 1. เตรียมฐานข้อมูล MySQL บน Cloud
1. สร้างฐานข้อมูล MySQL/MariaDB บนผู้ให้บริการที่เลือก (เช่น Aiven / TiDB Cloud / Railway)
2. นำเข้าไฟล์ SQL ของโปรเจกต์ (`elearning_db.sql`) เข้าไปในฐานข้อมูล
3. จดค่าการเชื่อมต่อ: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (หรือใช้ `DATABASE_URL`)

> หมายเหตุ: ตาราง `contact_messages` จะถูกสร้างอัตโนมัติเมื่อ Backend เริ่มทำงานครั้งแรก

---

## 2. Deploy Backend ขึ้น Render

มีไฟล์ `render.yaml` เตรียมไว้ให้แล้วที่ root ของโปรเจกต์ (ใช้ Blueprint ได้เลย) หรือตั้งค่าเองตามนี้:

- **Root Directory**: `project-typescript-react-express-nodejs-api/backend`
- **Build Command**: `npm install --include=dev && npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`

### Environment Variables บน Render
| Key | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `JWT_SECRET` | ข้อความสุ่มยาว ๆ (หรือให้ Render generate ให้) |
| `WEB_ORIGIN` | URL ของ Vercel Frontend เช่น `https://your-app.vercel.app` (ใส่หลาย URL คั่นด้วย `,` ได้) |
| `DEMO_MODE` | `true` (หากต้องการใช้หน้า `/demo-roles`) |
| `DB_HOST` | Host ของ Cloud MySQL |
| `DB_PORT` | Port ของ Cloud MySQL (ปกติ `3306` หรือตามผู้ให้บริการ) |
| `DB_USER` | Username ของฐานข้อมูล |
| `DB_PASSWORD` | Password ของฐานข้อมูล |
| `DB_NAME` | ชื่อฐานข้อมูล |
| `DB_SSL` | `true` (สำหรับ Cloud MySQL ส่วนใหญ่ที่บังคับ SSL) |
| `DB_SSL_REJECT_UNAUTHORIZED` | `false` (ถ้าผู้ให้บริการใช้ self-signed certificate) |

> หรือสามารถใช้ `DATABASE_URL=mysql://user:password@host:port/dbname` แทนชุดตัวแปร `DB_*` ได้

เมื่อ Deploy เสร็จ ทดสอบเปิด `https://<your-render-service>.onrender.com/api/health` จะต้องได้:
```json
{"status":"ok"}
```

---

## 3. Deploy Frontend ขึ้น Vercel

1. กด **Add New → Project** บน Vercel และเลือก Repository นี้
2. ตั้งค่าโปรเจกต์:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `project-typescript-react-express-nodejs-api/frontend`
   - **Build Command**: `npm run build` (ค่าเริ่มต้น)
   - **Output Directory**: `.next` (ค่าเริ่มต้น)
3. ตั้งค่า **Environment Variables** บน Vercel:
   | Key | Value |
   | --- | --- |
   | `BACKEND_URL` | URL ของ Render Backend เช่น `https://your-api.onrender.com` (ไม่ต้องใส่ `/` ปิดท้าย) |
4. กด **Deploy**

> `next.config.ts` จะ proxy `/api/:path*` และ `/uploads/:path*` ไปยัง `BACKEND_URL` อัตโนมัติ ทำให้ไม่ติดปัญหา CORS ส่วนรูปใน `/image/*` ถูกคัดลอกไว้ใน `frontend/public/image/` แล้วเพื่อให้ Vercel เสิร์ฟตรงจาก CDN

5. หลังได้ URL จริงของ Vercel ให้กลับไปอัปเดต `WEB_ORIGIN` บน Render ให้ตรงกัน

---

## ข้อควรทราบเพิ่มเติมสำหรับ Production
- **ไฟล์อัปโหลด (`/uploads`)**: แพลนฟรีของ Render เป็น Ephemeral filesystem (รีสตาร์ทแล้วไฟล์ที่อัปโหลดใหม่จะหาย) หากต้องการเก็บถาวรควรย้ายไปใช้ Cloud Storage (เช่น Cloudflare R2, S3, Cloudinary) หรือใช้ Render Disk
- **ฟอนต์ภาษาไทยในใบประกาศ PDF**: Backend รองรับ `PDF_FONT_PATH` และตรวจหาฟอนต์ Linux/Windows อัตโนมัติ (`NotoSansThai-Regular.ttf`, `Garuda.ttf`, `Waree.ttf`, `tahoma.ttf`) หากบน Render แสดงภาษาไทยเป็นสี่เหลี่ยม ให้เพิ่มไฟล์ `.ttf` ภาษาไทยใน `backend` แล้วตั้ง `PDF_FONT_PATH` ชี้ไปยังไฟล์นั้น
- **Render Free Tier Cold Start**: แพลนฟรีของ Render จะ sleep หากไม่มีทราฟฟิกประมาณ 15 นาที ทำให้การเรียกครั้งแรกหลัง sleep อาจช้า 10–15+ วินาที นอกช่วงเวลา 08.00–20.00 น. (มีแบนเนอร์แจ้งเตือน 2 ภาษาแสดงในเว็บแล้ว)
