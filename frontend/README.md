# Frontend - Time Attendance System

React Web Application สำหรับแสดงผลการลงเวลาแบบเรียลไทม์

## 🚀 การติดตั้ง

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. สร้างไฟล์ .env

สร้างไฟล์ `.env` ในโฟลเดอร์ `frontend/` และกำหนดค่าดังนี้:

```env
REACT_APP_API_URL=http://localhost:6001
REACT_APP_SOCKET_URL=http://localhost:6001
```

**หมายเหตุ**: สำหรับ Production เปลี่ยนเป็น URL จริงของ Backend

## 🏃 การรันโปรแกรม

### Development Mode

```bash
npm start
```

เปิดเบราว์เซอร์ที่: `http://localhost:6000`

### Production Build

```bash
npm run build
```

ไฟล์ static จะถูกสร้างใน `build/` folder

## 📁 โครงสร้างไฟล์

```
frontend/
├── public/
│   ├── index.html
│   └── ...
│
├── src/
│   ├── App.js                    # Main App + Router
│   ├── App.css                   # Global Styles
│   ├── index.js                  # Entry Point
│   │
│   ├── services/
│   │   ├── api.js               # Axios API Client
│   │   └── socket.js            # Socket.IO Service
│   │
│   ├── context/
│   │   └── AppContext.js        # Global State + WebSocket
│   │
│   ├── components/
│   │   ├── Navbar.js            # Navigation Bar + Socket Status
│   │   ├── Notification.js      # Toast Notification
│   │   ├── ScanIndicator.js     # RFID Scan Animation
│   │   └── AttendanceTable.js   # Reusable Table
│   │
│   └── pages/
│       ├── Dashboard.js         # Dashboard + Stats
│       ├── Dashboard.css
│       ├── History.js           # Attendance History
│       ├── History.css
│       ├── Reports.js           # Summary Reports
│       ├── Reports.css
│       ├── Employees.js         # Employee Management
│       └── Employees.css
│
├── package.json
└── .env
```

## 📱 หน้าจอและฟีเจอร์

### 1. Dashboard (/)

**ฟีเจอร์:**
- สถิติวันนี้ (จำนวนพนักงาน, เข้างาน, ออกงาน)
- Scan Indicator แสดงการสแกนล่าสุดพร้อม Animation
- ตารางรายการลงเวลาวันนี้
- ปุ่มทดสอบระบบ (Simulate Scan)

**Components ที่ใช้:**
- `<ScanIndicator />` - แสดงสถานะการสแกนล่าสุด
- `<AttendanceTable />` - แสดงรายการลงเวลา

### 2. History (/history)

**ฟีเจอร์:**
- กรองข้อมูลตามช่วงวันที่ (startDate, endDate)
- เลือกจำนวนรายการ (50, 100, 200, 500)
- แสดงประวัติการลงเวลาทั้งหมด

### 3. Reports (/reports)

**ฟีเจอร์:**
- เลือกช่วงวันที่สำหรับรายงาน
- แสดงสรุปรายวัน (first_in, last_out, work_minutes)
- คำนวณชั่วโมงทำงานอัตโนมัติ

### 4. Employees (/employees)

**ฟีเจอร์:**
- แสดงรายชื่อพนักงานแบบ Card Layout
- เพิ่ม/แก้ไข/ลบพนักงาน
- ผูก RFID UID กับพนักงาน
- Modal Form สำหรับ CRUD

## 🧩 Services

### api.js - Axios API Client

#### employeeAPI

```javascript
import { employeeAPI } from './services/api';

// ดึงพนักงานทั้งหมด
const employees = await employeeAPI.getAllEmployees();

// เพิ่มพนักงาน
await employeeAPI.createEmployee({
  uid: '1234567890',
  employee_code: 'EMP001',
  name: 'John',
  lastname: 'Doe'
});

// แก้ไขพนักงาน
await employeeAPI.updateEmployee(id, { name: 'Jane' });

// ลบพนักงาน
await employeeAPI.deleteEmployee(id);
```

#### attendanceAPI

```javascript
import { attendanceAPI } from './services/api';

// ดึงรายการวันนี้
const today = await attendanceAPI.getTodayAttendance();

// ดึงประวัติ
const history = await attendanceAPI.getAttendanceHistory({
  startDate: '2024-01-01',
  endDate: '2024-01-31',
  limit: 100
});

// ดึงรายงาน
const report = await attendanceAPI.getAttendanceReport({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});
```

### socket.js - Socket.IO Service

```javascript
import socketService from './services/socket';

// Connect (จะ auto-connect เมื่อ AppContext mount)
socketService.connect();

// Listen to events
socketService.on('rfid-scanned', (data) => {
  console.log('RFID Scanned:', data);
});

// Simulate scan (สำหรับทดสอบ)
socketService.emit('simulate-scan', { uid: '1234567890' });

// Disconnect
socketService.disconnect();
```

## 🎨 Styling

### Global Styles (App.css)

ใช้ CSS Variables สำหรับ theming:

```css
:root {
  --primary-color: #4CAF50;
  --secondary-color: #2196F3;
  --danger-color: #f44336;
  --warning-color: #ff9800;
  --text-color: #333;
  --border-color: #e0e0e0;
}
```

### Component Styles

แต่ละ Page/Component มี CSS file แยก:
- `Dashboard.css`
- `History.css`
- `Reports.css`
- `Employees.css`

### Responsive Design

รองรับ Mobile/Tablet:
```css
@media (max-width: 768px) {
  /* Mobile styles */
}
```

## 🔌 Context API (AppContext)

### Global State

```javascript
const {
  // WebSocket Data
  latestScan,           // การสแกนล่าสุด
  todayAttendance,      // รายการวันนี้ []
  todayStats,           // สถิติวันนี้ {}
  notification,         // notification object
  isSocketConnected,    // WebSocket status
  
  // Functions
  simulateScan,         // ฟังก์ชันทดสอบ
  showNotification      // แสดง toast
} = useApp();
```

### การใช้งาน

```javascript
import { useApp } from '../context/AppContext';

function MyComponent() {
  const { latestScan, todayAttendance } = useApp();
  
  return (
    <div>
      {latestScan && <p>UID: {latestScan.uid}</p>}
      <p>Today: {todayAttendance.length} records</p>
    </div>
  );
}
```

## 🧪 การทดสอบ

### 1. ทดสอบผ่าน UI (Dashboard)

ในหน้า Dashboard มีปุ่มทดสอบ:
- **สแกนพนักงาน EMP001** - ทดสอบ UID: 1234567890
- **สแกนพนักงาน EMP002** - ทดสอบ UID: 0987654321
- **บัตรไม่ถูกต้อง** - ทดสอบ UID ที่ไม่มีในระบบ

### 2. ทดสอบผ่าน Browser Console

```javascript
// Simulate RFID Scan
window.socketService.emit('simulate-scan', { uid: '1234567890' });

// ดู Context State (ใช้ React DevTools)
// Components -> AppProvider -> hooks
```

## 🔧 Configuration

### API URL

แก้ไขใน `.env`:

**Development:**
```env
REACT_APP_API_URL=http://localhost:6001
REACT_APP_SOCKET_URL=http://localhost:6001
```

**Production:**
```env
REACT_APP_API_URL=https://your-domain.com
REACT_APP_SOCKET_URL=https://your-domain.com
```

## 📦 Build & Deploy

### Build for Production

```bash
npm run build
```

### Deploy ด้วย Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /path/to/frontend/build;
    index index.html;
    
    location / {
        try_files $uri /index.html;
    }
    
    # API Proxy
    location /api/ {
        proxy_pass http://localhost:6001;
    }
    
    # WebSocket Proxy
    location /socket.io/ {
        proxy_pass http://localhost:6001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### Deploy ด้วย Express (Serve Static)

```javascript
// backend/server.js
const path = require('path');

// Serve static files from React build
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Handle React routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});
```

## 🎨 Customization

### เปลี่ยนสี Theme

แก้ไขใน `App.css`:

```css
:root {
  --primary-color: #your-color;
  --secondary-color: #your-color;
}
```

### เพิ่ม Page ใหม่

1. สร้างไฟล์ใน `src/pages/NewPage.js`
2. เพิ่ม Route ใน `App.js`:

```javascript
import NewPage from './pages/NewPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/new-page" element={<NewPage />} />
    </Routes>
  );
}
```

3. เพิ่มลิงก์ใน `components/Navbar.js`

## 🔍 Troubleshooting

### Cannot connect to backend

**Error (Console):**
```
Network Error
```

**แก้ไข:**
- ตรวจสอบว่า Backend ทำงานอยู่ที่ port 6001
- ตรวจสอบ `REACT_APP_API_URL` ใน `.env`
- ตรวจสอบ CORS configuration ใน Backend

### WebSocket not working

**Error (Console):**
```
WebSocket connection failed
```

**แก้ไข:**
- ตรวจสอบ `REACT_APP_SOCKET_URL` ใน `.env`
- ตรวจสอบ CORS_ORIGIN ใน Backend `.env`
- ตรวจสอบ Firewall/Proxy configuration

### Blank page after build

**Error:**
- Build สำเร็จแต่เปิดหน้าเว็บแล้วเป็นหน้าว่าง

**แก้ไข:**
- ตรวจสอบ Browser Console มี error หรือไม่
- ตรวจสอบ path ใน `package.json` ถ้า deploy ใน subdirectory:

```json
{
  "homepage": "/subfolder"
}
```

## 📚 Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.16.0",
  "axios": "^1.5.0",
  "socket.io-client": "^4.6.2",
  "moment": "^2.29.4",
  "moment-timezone": "^0.5.43",
  "recharts": "^2.8.0"
}
```

## 🔐 Security Notes

1. **Environment Variables**: อย่า commit `.env` ลง git
2. **API Keys**: ถ้ามี API keys ให้เก็บใน `.env` และใช้ `REACT_APP_` prefix
3. **Authentication**: สำหรับ Production ควรเพิ่ม Login/Authentication
4. **HTTPS**: ใช้ HTTPS สำหรับ Production

---

**หมายเหตุ**: React Development Server จะรันที่ `http://localhost:6000` (PORT=6000 ใน package.json หรือใช้ค่า default)
