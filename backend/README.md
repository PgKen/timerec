# Backend - Time Attendance System

ระบบ Backend สำหรับการลงเวลาพนักงานด้วย RFID

## 🚀 การติดตั้ง

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. ตั้งค่า Database

```bash
# เข้าสู่ MySQL
mysql -u root -p

# Import schema จากไฟล์ database.sql ที่ root project
mysql -u root -p < ../database.sql
```

### 3. สร้างไฟล์ .env

สร้างไฟล์ `.env` ในโฟลเดอร์ `backend/` และกำหนดค่าดังนี้:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=time_attendance
DB_PORT=3306

# Server Configuration
PORT=3001
CORS_ORIGIN=http://localhost:6000

# Serial Port Configuration (เปลี่ยนตามระบบของคุณ)
SERIAL_PORT=/dev/serial0  # Raspberry Pi
# SERIAL_PORT=COM3        # Windows
# SERIAL_PORT=/dev/ttyUSB0  # Linux USB-TTL
```

## 🏃 การรันโปรแกรม

### Development Mode

```bash
# ติดตั้ง nodemon (optional)
npm install -g nodemon

# รันด้วย nodemon (auto-restart on file change)
npm run dev

# หรือรันแบบปกติ
npm start
```

### Production Mode

```bash
# ใช้ PM2 (แนะนำ)
npm install -g pm2

pm2 start server.js --name timerec-backend
pm2 save
pm2 startup

# ดูสถานะ
pm2 status

# ดู logs
pm2 logs timerec-backend
```

## 📁 โครงสร้างไฟล์

```
backend/
├── server.js                    # Main Server (Express + Socket.IO + RFID)
├── package.json
├── .env                         # Environment Variables
│
├── config/
│   └── database.js              # MySQL Connection Pool
│
├── models/
│   ├── employeeModel.js         # Employee CRUD Operations
│   └── attendanceModel.js       # Attendance Logs & Queries
│
├── services/
│   └── rfidReader.js            # RFID Reader Service (RDM6300)
│
├── controllers/
│   ├── employeeController.js    # Employee Business Logic
│   └── attendanceController.js  # Attendance Business Logic
│
└── routes/
    ├── employeeRoutes.js        # Employee API Routes
    └── attendanceRoutes.js      # Attendance API Routes
```

## 🔌 API Endpoints

### Health Check

```http
GET /api/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 1234.56,
  "database": "connected"
}
```

### Employees API

#### ดึงรายชื่อพนักงานทั้งหมด
```http
GET /api/employees
```

#### ดึงข้อมูลพนักงาน 1 คน
```http
GET /api/employees/:id
```

#### เพิ่มพนักงานใหม่
```http
POST /api/employees
Content-Type: application/json

{
  "uid": "1234567890",
  "employee_code": "EMP001",
  "name": "John",
  "lastname": "Doe",
  "department": "IT",
  "position": "Developer",
  "phone": "0812345678",
  "email": "john@example.com"
}
```

#### แก้ไขข้อมูลพนักงาน
```http
PUT /api/employees/:id
Content-Type: application/json

{
  "name": "Jane",
  "lastname": "Smith",
  ...
}
```

#### ลบพนักงาน
```http
DELETE /api/employees/:id
```

#### ค้นหาพนักงาน
```http
GET /api/employees/search?q=John
```

### Attendance API

#### ดูรายการวันนี้
```http
GET /api/attendance/today
```

#### ดูประวัติการลงเวลา
```http
GET /api/attendance/history?startDate=2024-01-01&endDate=2024-01-31&limit=100
```

Query Parameters:
- `startDate`: วันที่เริ่มต้น (YYYY-MM-DD)
- `endDate`: วันที่สิ้นสุด (YYYY-MM-DD)
- `employeeId`: กรองตามพนักงาน (optional)
- `scanType`: กรองตามประเภท 'in' หรือ 'out' (optional)
- `limit`: จำนวนรายการสูงสุด (default: 100)

#### รายงานสรุป
```http
GET /api/attendance/report?startDate=2024-01-01&endDate=2024-01-31
```

Response จะแสดงข้อมูลจาก VIEW `daily_attendance_summary`:
```json
{
  "success": true,
  "data": [
    {
      "date": "2024-01-15",
      "employee_code": "EMP001",
      "name": "John",
      "lastname": "Doe",
      "department": "IT",
      "first_in": "2024-01-15T08:30:00",
      "last_out": "2024-01-15T17:30:00",
      "total_in": 1,
      "total_out": 1,
      "work_minutes": 540
    }
  ]
}
```

#### สถิติวันนี้
```http
GET /api/attendance/stats/today
```

Response:
```json
{
  "success": true,
  "data": {
    "total_employees": 5,
    "total_in": 5,
    "total_out": 3
  }
}
```

## 🔌 WebSocket Events

### Server → Client

#### `rfid-scanned`
ส่งเมื่อมีการสแกนบัตร RFID

```javascript
{
  "success": true,
  "message": "บันทึกเวลาเข้างานสำเร็จ",
  "employee": {
    "id": 1,
    "uid": "1234567890",
    "employee_code": "EMP001",
    "name": "John",
    "lastname": "Doe",
    "department": "IT"
  },
  "scanType": "in",  // 'in' หรือ 'out'
  "datetime": "2024-01-15T08:30:00.000Z",
  "uid": "1234567890"
}
```

### Client → Server

#### `simulate-scan`
ใช้สำหรับทดสอบระบบโดยไม่ต้องมี RFID จริง

```javascript
socket.emit('simulate-scan', { uid: '1234567890' });
```

## 🔧 Configuration

### Serial Port

แก้ไขใน `.env`:

**Raspberry Pi:**
```env
SERIAL_PORT=/dev/serial0
```

**Windows:**
```env
SERIAL_PORT=COM3
```

**Linux (USB-TTL):**
```env
SERIAL_PORT=/dev/ttyUSB0
```

### Mock Mode

หาก Serial Port ไม่สามารถเชื่อมต่อได้ ระบบจะทำงานในโหมด **Mock Mode** อัตโนมัติ:
- ไม่มี RFID Reader ทำงานจริง
- สามารถทดสอบผ่าน WebSocket `simulate-scan` event ได้

## 📊 Database Models

### employeeModel.js

Methods:
- `getAllEmployees()` - ดึงพนักงานทั้งหมด
- `getEmployeeById(id)` - ดึงข้อมูล 1 คน
- `getEmployeeByUID(uid)` - ค้นหาด้วย UID
- `searchEmployees(keyword)` - ค้นหาพนักงาน
- `createEmployee(data)` - เพิ่มพนักงาน
- `updateEmployee(id, data)` - แก้ไขข้อมูล
- `deleteEmployee(id)` - ลบพนักงาน

### attendanceModel.js

Methods:
- `createAttendanceLog(employeeId, uid, scanType)` - บันทึกการสแกน
- `getLatestScanToday(employeeId)` - ดึงการสแกนล่าสุดของวันนี้
- `checkRecentScan(employeeId, seconds)` - เช็ค debounce
- `getTodayAttendance()` - ดึงรายการวันนี้
- `getAttendanceHistory(filters)` - ดึงประวัติ
- `getDailySummary(filters)` - ดึงรายงานสรุป
- `getTodayStats()` - ดึงสถิติวันนี้

## 🛡️ Security

1. **Environment Variables**: อย่า commit ไฟล์ `.env` ลง git
2. **Prepared Statements**: ใช้ `mysql2` แบบ prepared statements
3. **CORS**: จำกัด origin ใน CORS_ORIGIN
4. **Input Validation**: ตรวจสอบข้อมูลก่อน insert database

## 🧪 Testing

### ทดสอบ API ด้วย curl

```bash
# Health check
curl http://localhost:6001/api/health

# ดูพนักงานทั้งหมด
curl http://localhost:6001/api/employees

# ดูรายการวันนี้
curl http://localhost:6001/api/attendance/today

# ดูสถิติวันนี้
curl http://localhost:6001/api/attendance/stats/today
```

### ทดสอบ WebSocket

ใช้ไฟล์ test HTML:

```html
<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.socket.io/4.6.2/socket.io.min.js"></script>
</head>
<body>
  <button onclick="testScan()">Test Scan</button>
  
  <script>
    const socket = io('http://localhost:6001');
    
    socket.on('connect', () => {
      console.log('Connected:', socket.id);
    });
    
    socket.on('rfid-scanned', (data) => {
      console.log('RFID Scanned:', data);
    });
    
    function testScan() {
      socket.emit('simulate-scan', { uid: '1234567890' });
    }
  </script>
</body>
</html>
```

## 🔍 Troubleshooting

### Cannot open serial port

**Error:**
```
Error: Error: Cannot open /dev/serial0
```

**แก้ไข:**
```bash
# ตรวจสอบว่ามี serial port หรือไม่
ls -l /dev/serial*

# เพิ่ม permission
sudo chmod 666 /dev/serial0

# หรือเพิ่ม user เข้า dialout group
sudo usermod -a -G dialout $USER
```

### Database connection error

**Error:**
```
Error: Access denied for user 'root'@'localhost'
```

**แก้ไข:**
- ตรวจสอบ DB_USER และ DB_PASSWORD ใน `.env`
- ตรวจสอบว่า MySQL service ทำงานอยู่: `sudo systemctl status mysql`

### Port already in use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::6001
```

**แก้ไข:**
```bash
# หา process ที่ใช้ port 6001
lsof -i :6001

# หรือใน Windows
netstat -ano | findstr :6001

# Kill process หรือเปลี่ยน PORT ใน .env
```

## 📝 Logs

ดู logs:
```bash
# ถ้าใช้ PM2
pm2 logs timerec-backend

# ถ้ารันแบบปกติ
# Logs จะแสดงใน console
```

---

**หมายเหตุ**: สำหรับ Production ควรเพิ่ม Authentication/Authorization (JWT, Passport.js) และ HTTPS
