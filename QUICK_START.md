# Quick Start Guide

## ติดตั้งและรันโปรเจกต์ (Development)

### ขั้นที่ 1: Database

```bash
# เข้า MySQL
mysql -u root -p

# Import database
mysql -u root -p < database.sql

# หรือ
mysql> source database.sql;
```

### ขั้นที่ 2: Backend

```bash
cd backend
npm install

# สร้างไฟล์ .env
cp .env.example .env

# แก้ไข .env (ใส่ DB_PASSWORD)
# nano .env  (Linux/Mac)
# notepad .env  (Windows)

# รัน backend
npm start

# หรือ development mode (auto-restart)
npm run dev
```

### ขั้นที่ 3: Frontend

```bash
cd frontend
npm install

# สร้างไฟล์ .env (optional)
cp .env.example .env

# รัน frontend
npm start
```

### ขั้นที่ 4: เข้าใช้งาน

เปิดเบราว์เซอร์: **http://localhost:6000**

---

## ทดสอบระบบ (ไม่มี RFID)

1. เปิดหน้า **Dashboard**
2. คลิกปุ่ม **"🧪 ทดสอบระบบ"**
3. กดปุ่ม **"สแกนพนักงาน EMP001"**
4. ระบบจะแสดงการสแกนแบบเรียลไทม์

---

## Production (Raspberry Pi)

ดู **INSTALL_RASPBERRY_PI.md** สำหรับคู่มือแบบเต็ม

### ติดตั้ง PM2

```bash
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### ตรวจสอบสถานะ

```bash
pm2 status
pm2 logs timerec-backend
```

---

## ปัญหาที่พบบ่อย

### Backend ไม่เชื่อมต่อ Database

**Error:** `Access denied for user 'root'@'localhost'`

**แก้ไข:** ตรวจสอบ `DB_PASSWORD` ใน backend/.env

### Serial Port ไม่พบ (Raspberry Pi)

**Error:** `Cannot open /dev/serial0`

**แก้ไข:**
```bash
sudo raspi-config
# Interface Options -> Serial Port
# - Login shell: No
# - Serial hardware: Yes

sudo reboot
```

### Frontend ไม่เชื่อมต่อ Backend

**Error:** `Network Error`

**แก้ไข:**
- ตรวจสอบ Backend ทำงานที่ port 6001
- ตรวจสอบ `REACT_APP_API_URL` ใน frontend/.env

---

## เอกสารเพิ่มเติม

- **README.md** - ภาพรวมโปรเจกต์
- **backend/README.md** - API Documentation
- **frontend/README.md** - Frontend Components
- **INSTALL_RASPBERRY_PI.md** - Raspberry Pi Setup

---

## Scripts ที่มีให้ใช้ (Root)

```bash
# ติดตั้งทั้งหมด
npm run install-all

# รัน Backend
npm run start-backend

# รัน Frontend
npm run start-frontend

# Build Frontend
npm run build-frontend

# PM2 Commands
npm run pm2-start
npm run pm2-logs
npm run pm2-status
```

---

**เริ่มต้นใช้งานได้เลย! 🚀**
