# ระบบลงเวลาพนักงานด้วย RFID (RDM6300)

โปรเจกต์ระบบลงเวลาพนักงานที่ใช้เทคโนโลยี RFID 125KHz (RDM6300) สำหรับสแกนบัตร และแสดงผลแบบเรียลไทม์ผ่าน Web Application

## 🎯 คุณสมบัติหลัก

- **📡 สแกนบัตร RFID แบบเรียลไทม์**: รองรับเครื่องอ่าน RDM6300 125KHz ผ่าน Serial Port
- **🔄 Auto Toggle เข้า-ออก**: ระบบอัตโนมัติกำหนด Scan Type (เข้า/ออก) ตามรายการล่าสุดของวัน
- **⚡ WebSocket Real-time**: แสดงผลทันทีที่มีการสแกนบัตร
- **📊 Dashboard แสดงสถิติ**: สถิติวันนี้ (จำนวนพนักงาน, เข้างาน, ออกงาน)
- **📋 ประวัติการลงเวลา**: ดูประวัติทั้งหมด พร้อมกรองตามวันที่
- **📈 รายงานสรุป**: รายงานเข้า-ออก พร้อมคำนวณชั่วโมงทำงาน
- **👥 จัดการพนักงาน**: เพิ่ม/แก้ไข/ลบข้อมูลพนักงาน ผูก UID กับพนักงาน
- **🛡️ Debounce Protection**: ป้องกันการสแกนซ้ำภายใน 5 วินาที

## 🏗️ สถาปัตยกรรมระบบ

```
┌─────────────────┐      Serial Port       ┌─────────────────┐
│   RDM6300       │ ───────────────────► │   Backend       │
│   RFID Reader   │                        │   (Node.js)     │
└─────────────────┘                        │   - Express     │
                                           │   - MySQL       │
                                           │   - Socket.IO   │
                                           └────────┬────────┘
                                                    │
                                              WebSocket +
                                              REST API
                                                    │
                                           ┌────────▼────────┐
                                           │   Frontend      │
                                           │   (React)       │
                                           │   - Real-time   │
                                           │   - Dashboard   │
                                           └─────────────────┘
```

## 📦 เทคโนโลยีที่ใช้

### Backend
- **Node.js** + **Express** - Web Server & REST API
- **MySQL** - Database (mysql2 with connection pool)
- **Socket.IO** - WebSocket สำหรับ Real-time Communication
- **serialport** - อ่านข้อมูล RFID จาก Serial Port
- **moment-timezone** - จัดการวันที่เวลา (Timezone: Asia/Bangkok)

### Frontend
- **React 18** - UI Framework
- **React Router** - Client-side Routing
- **Socket.IO Client** - WebSocket Client
- **Axios** - HTTP Client
- **Moment.js** - Date/Time Formatting
- **Recharts** - Charts (สำหรับรายงาน)

## 📂 โครงสร้างโปรเจกต์

```
timerec/
├── database.sql              # MySQL Schema และ Sample Data
├── README.md                 # เอกสารหลัก (ไฟล์นี้)
│
├── backend/                  # Node.js Backend
│   ├── server.js            # Main Server (Express + Socket.IO)
│   ├── package.json         # Dependencies
│   ├── .env                 # Environment Variables
│   │
│   ├── config/
│   │   └── database.js      # MySQL Connection Pool
│   │
│   ├── models/
│   │   ├── employeeModel.js      # Employee CRUD
│   │   └── attendanceModel.js    # Attendance Logs & Queries
│   │
│   ├── services/
│   │   └── rfidReader.js    # RFID Reader Service (RDM6300)
│   │
│   ├── controllers/
│   │   ├── employeeController.js
│   │   └── attendanceController.js
│   │
│   └── routes/
│       ├── employeeRoutes.js
│       └── attendanceRoutes.js
│
└── frontend/                # React Frontend
    ├── package.json
    ├── .env
    │
    ├── public/
    │   └── index.html
    │
    └── src/
        ├── App.js           # Main App with Routes
        ├── App.css
        │
        ├── services/
        │   ├── api.js       # Axios API Client
        │   └── socket.js    # Socket.IO Service
        │
        ├── context/
        │   └── AppContext.js  # Global State + WebSocket
        │
        ├── components/
        │   ├── Navbar.js
        │   ├── Notification.js
        │   ├── ScanIndicator.js
        │   └── AttendanceTable.js
        │
        └── pages/
            ├── Dashboard.js      # Dashboard + Stats
            ├── History.js        # ประวัติการลงเวลา
            ├── Reports.js        # รายงานสรุป
            └── Employees.js      # จัดการพนักงาน
```

## 🚀 การติดตั้งและใช้งาน

### ข้อกำหนดเบื้องต้น

- **Node.js** >= 14.x
- **MySQL** >= 5.7 หรือ **MariaDB**
- **RDM6300 RFID Reader** (125KHz)
- **Raspberry Pi** หรือคอมพิวเตอร์ที่มี Serial Port (สำหรับใช้งานจริง)

### 1. ติดตั้ง Database

```bash
# เข้าสู่ MySQL
mysql -u root -p

# Import Database Schema
mysql -u root -p < database.sql

# หรือใช้คำสั่งใน MySQL shell
mysql> source /path/to/database.sql;
```

### 2. ติดตั้ง Backend

```bash
cd backend
npm install

# สร้างไฟล์ .env (ตัวอย่างอยู่ใน backend/.env)
# แก้ไขค่าให้ตรงกับระบบของคุณ
```

**ไฟล์ backend/.env:**
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=time_attendance
DB_PORT=3306

# Server Configuration
PORT=6001
CORS_ORIGIN=http://localhost:6000

# Serial Port Configuration
SERIAL_PORT=/dev/serial0  # Raspberry Pi
# SERIAL_PORT=COM3        # Windows
```

**เริ่มต้น Backend:**
```bash
npm start
# หรือใช้ nodemon สำหรับ development
npm run dev
```

### 3. ติดตั้ง Frontend

```bash
cd frontend
npm install

# สร้างไฟล์ .env (ตัวอย่างอยู่ใน frontend/.env)
```

**ไฟล์ frontend/.env:**
```env
REACT_APP_API_URL=http://localhost:6001
REACT_APP_SOCKET_URL=http://localhost:6001
```

**เริ่มต้น Frontend:**
```bash
npm start
# เปิดเบราว์เซอร์ที่ http://localhost:6000
```

### 4. Build สำหรับ Production

```bash
cd frontend
npm run build

# ไฟล์ static จะอยู่ใน frontend/build/
# สามารถ serve ด้วย nginx หรือ serve ผ่าน Express
```

## 🔧 การเชื่อมต่อฮาร์ดแวร์ (RDM6300)

### Pin Configuration

| RDM6300 Pin | Raspberry Pi | Arduino | Windows (USB-TTL) |
|-------------|--------------|---------|-------------------|
| VCC (5V)    | Pin 2 (5V)   | 5V      | 5V                |
| GND         | Pin 6 (GND)  | GND     | GND               |
| TX          | Pin 10 (RX)  | Pin 0/1 | RX                |

### การเปิดใช้งาน Serial Port บน Raspberry Pi

```bash
# 1. เปิด raspi-config
sudo raspi-config

# 2. เลือก: Interface Options -> Serial Port
# - Login shell over serial: No
# - Serial port hardware: Yes

# 3. Reboot
sudo reboot

# 4. ตรวจสอบ Serial Port
ls -l /dev/serial*
# ควรเห็น /dev/serial0
```

### โปรโตคอล RDM6300 (14 Bytes)

```
┌─────┬──────────┬──────────┬─────┐
│ STX │ 10 Bytes │ 2 Bytes  │ ETX │
│0x02 │   UID    │ Checksum │0x03 │
└─────┴──────────┴──────────┴─────┘

ตัวอย่าง: 02 31 32 33 34 35 36 37 38 39 30 43 46 03
         └─ STX
            └──────────────────────────────┘ UID: 1234567890 (ASCII Hex)
                                          └───┘ Checksum: CF
                                              └─ ETX
```

## 📊 Database Schema

### ตาราง `employees`
```sql
- id: INT PRIMARY KEY AUTO_INCREMENT
- uid: VARCHAR(20) UNIQUE      -- RFID UID (10 หลัก)
- employee_code: VARCHAR(20) UNIQUE
- name: VARCHAR(100)
- lastname: VARCHAR(100)
- department: VARCHAR(100)
- position: VARCHAR(100)
- phone: VARCHAR(20)
- email: VARCHAR(100)
- is_active: BOOLEAN DEFAULT 1
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

### ตาราง `attendance_logs`
```sql
- id: INT PRIMARY KEY AUTO_INCREMENT
- employee_id: INT              -- FK -> employees(id)
- uid: VARCHAR(20)
- scan_type: ENUM('in', 'out')  -- เข้า/ออก
- scan_datetime: DATETIME
- created_at: TIMESTAMP
```

### View `daily_attendance_summary`
```sql
- date: DATE
- employee_id, employee_code, name, lastname, department
- first_in: เวลาเข้างานครั้งแรก
- last_out: เวลาออกงานครั้งสุดท้าย
- total_in: จำนวนครั้งที่เข้า
- total_out: จำนวนครั้งที่ออก
- work_minutes: ชั่วโมงทำงาน (คำนวณจาก first_in - last_out)
```

## 🧪 การทดสอบระบบ

### 1. ทดสอบ Backend (ไม่ใช้ RFID)

Backend มี **Mock Mode** อัตโนมัติ หาก Serial Port เชื่อมต่อไม่ได้

```bash
# เริ่ม Backend
npm start

# ใน terminal จะแสดง:
# "⚠️  Serial port /dev/serial0 not found. Running in MOCK MODE."
```

### 2. ทดสอบผ่าน Frontend

เข้าไปที่หน้า **Dashboard** จะมีปุ่ม **🧪 ทดสอบระบบ**:
- **สแกนพนักงาน EMP001** - สแกน UID: 1234567890
- **สแกนพนักงาน EMP002** - สแกน UID: 0987654321
- **บัตรไม่ถูกต้อง** - สแกน UID ที่ไม่มีในระบบ

### 3. ทดสอบผ่าน API

```bash
# Health Check
curl http://localhost:6001/api/health

# ดูพนักงานทั้งหมด
curl http://localhost:6001/api/employees

# ดูประวัติวันนี้
curl http://localhost:6001/api/attendance/today
```

## 📱 หน้าจอการใช้งาน

### 1. Dashboard
- **สถิติวันนี้**: จำนวนพนักงาน, เข้างาน, ออกงาน
- **Scan Indicator**: แสดงการสแกนล่าสุดแบบเรียลไทม์ พร้อม Animation
- **รายการวันนี้**: ตารางแสดงรายการลงเวลาวันนี้ทั้งหมด

### 2. History (ประวัติ)
- กรองข้อมูลตามช่วงวันที่
- แสดงประวัติการลงเวลาทั้งหมด
- Pagination (50, 100, 200, 500 รายการ)

### 3. Reports (รายงาน)
- เลือกช่วงวันที่
- แสดงสรุปการเข้า-ออก รายวัน
- คำนวณชั่วโมงทำงานอัตโนมัติ

### 4. Employees (จัดการพนักงาน)
- เพิ่ม/แก้ไข/ลบพนักงาน
- ผูก UID กับพนักงาน
- แสดงข้อมูลแบบ Card Layout

## 🔐 Security Considerations

1. **Database**: ใช้ Prepared Statements (mysql2) ป้องกัน SQL Injection
2. **CORS**: จำกัด Origin ใน .env (CORS_ORIGIN)
3. **Environment Variables**: ไม่เก็บ credentials ใน code
4. **Input Validation**: ตรวจสอบข้อมูลก่อนบันทึกลง Database
5. **Production**: ควรเพิ่ม Authentication/Authorization (JWT, Session)

## 🛠️ Troubleshooting

### Backend ไม่สามารถเชื่อมต่อ Database
```
Error: Access denied for user 'root'@'localhost'
```
**แก้ไข**: ตรวจสอบ username/password ใน backend/.env

### Serial Port ไม่พบ
```
Error: Cannot open /dev/serial0
```
**แก้ไข**:
1. ตรวจสอบว่า RDM6300 เชื่อมต่ออยู่
2. ตรวจสอบ permission: `sudo chmod 666 /dev/serial0`
3. เปิดใช้งาน Serial ใน raspi-config

### Frontend ไม่สามารถเชื่อมต่อ Backend
```
Network Error
```
**แก้ไข**: ตรวจสอบว่า Backend ทำงานอยู่ที่ port 6001 และ REACT_APP_API_URL ถูกต้อง

### WebSocket ไม่ทำงาน
- ตรวจสอบ CORS_ORIGIN ใน backend/.env
- ตรวจสอบ Firewall (port 3001)
- ดู Console ของเบราว์เซอร์มี Error หรือไม่

## 📝 API Documentation

### Employees API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | ดึงรายชื่อพนักงานทั้งหมด |
| GET | `/api/employees/:id` | ดึงข้อมูลพนักงาน 1 คน |
| POST | `/api/employees` | เพิ่มพนักงานใหม่ |
| PUT | `/api/employees/:id` | แก้ไขข้อมูลพนักงาน |
| DELETE | `/api/employees/:id` | ลบพนักงาน |
| GET | `/api/employees/search?q=keyword` | ค้นหาพนักงาน |

### Attendance API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance/today` | ดึงรายการวันนี้ |
| GET | `/api/attendance/history?startDate=&endDate=` | ดึงประวัติ |
| GET | `/api/attendance/report?startDate=&endDate=` | สร้างรายงาน |
| GET | `/api/attendance/stats/today` | สถิติวันนี้ |

### WebSocket Events

| Event | Direction | Data |
|-------|-----------|------|
| `rfid-scanned` | Server → Client | `{success, message, employee, scanType, datetime, uid}` |
| `simulate-scan` | Client → Server | `{uid}` |
| `connection` | Both | Connection established |

## 🚀 Deployment (Production)

### 1. ใช้ PM2 (Process Manager)

```bash
# ติดตั้ง PM2
npm install -g pm2

# สร้างไฟล์ ecosystem.config.js
module.exports = {
  apps: [{
    name: 'timerec-backend',
    script: './backend/server.js',
    watch: false,
    env: {
      NODE_ENV: 'production'
    }
  }]
};

# เริ่มต้น
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 2. ใช้ Nginx เป็น Reverse Proxy

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend (Static Files)
    location / {
        root /path/to/frontend/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:6001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket
    location /socket.io/ {
        proxy_pass http://localhost:6001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 📞 ติดต่อ & สนับสนุน

หากพบปัญหาหรือต้องการคำแนะนำเพิ่มเติม:
- **Issues**: สร้าง Issue ใน GitHub Repository
- **Email**: your-email@example.com

## 📄 License

MIT License - สามารถนำไปใช้และแก้ไขได้อย่างอิสระ

---

**สร้างด้วย ❤️ โดยใช้ Node.js, React และ RFID Technology**
#   t i m e r e c  
 