// server.js
// Main Express Server with Socket.IO and RFID Reader Integration

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const apiRoutes = require('./routes/api');
const { getRFIDReader } = require('./services/rfidReader');
const AttendanceController = require('./controllers/attendanceController');

// สร้าง Express app
const app = express();
const server = http.createServer(app);

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:6000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:6000'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// เพิ่ม io ใน request object เพื่อใช้ใน controllers
app.use((req, res, next) => {
  req.io = io;
  next();
});

// API Routes
app.use('/api', apiRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'RFID Time Attendance System API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      employees: '/api/employees',
      attendance: '/api/attendance/today',
      history: '/api/attendance/history',
      report: '/api/attendance/report'
    }
  });
});

// ========================================
// Socket.IO Events
// ========================================

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });

  // รับคำสั่งจำลองการสแกนจาก client (สำหรับทดสอบ)
  socket.on('simulate-scan', async (uid) => {
    console.log('🧪 Simulating scan from client:', uid);
    const result = await AttendanceController.processRFIDScan(uid);
    io.emit('rfid-scanned', result);
  });
});

// ========================================
// RFID Reader Integration
// ========================================

let rfidReader = null;
let isUsingMockMode = false;

async function initializeRFIDReader() {
  try {
    const serialPort = process.env.SERIAL_PORT || '/dev/serial0';
    const baudRate = parseInt(process.env.SERIAL_BAUDRATE || 9600);

    console.log('🔌 Initializing RFID reader...');
    console.log(`   Port: ${serialPort}`);
    console.log(`   Baud Rate: ${baudRate}`);

    rfidReader = getRFIDReader(serialPort, baudRate);

    // ฟัง event เมื่ออ่าน RFID สำเร็จ
    rfidReader.on('rfid-scanned', async (uid) => {
      console.log('📡 RFID Card Detected:', uid);
      
      // ประมวลผลการสแกน
      const result = await AttendanceController.processRFIDScan(uid);
      
      // Broadcast ผ่าน WebSocket ไปยัง clients ทั้งหมด
      io.emit('rfid-scanned', result);
      
      // แสดงผลในคอนโซล
      if (result.success) {
        console.log(`✅ ${result.message}`);
        console.log(`   พนักงาน: ${result.employee.name} ${result.employee.lastname} (${result.employee.employee_code})`);
        console.log(`   ประเภท: ${result.scanTypeText}`);
        console.log(`   เวลา: ${result.datetime}`);
      } else {
        console.log(`❌ ${result.message}`);
      }
    });

    rfidReader.on('error', (error) => {
      console.error('❌ RFID Reader Error:', error.message);
    });

    rfidReader.on('disconnect', () => {
      console.log('⚠️  RFID Reader Disconnected');
    });

    rfidReader.on('connected', () => {
      console.log('✅ RFID Reader Connected and Ready');
    });

    // เชื่อมต่อกับ RFID reader
    await rfidReader.connect();
    isUsingMockMode = false;

  } catch (error) {
    console.error('❌ Failed to initialize RFID reader:', error.message);
    console.log('⚠️  Running in MOCK MODE - Use /api/attendance/simulate for testing');
    console.log('💡 Or use Socket.IO event "simulate-scan" from frontend');
    isUsingMockMode = true;
  }
}

// ========================================
// Error Handling
// ========================================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ========================================
// Start Server
// ========================================

const PORT = process.env.PORT || 6001;

server.listen(PORT, async () => {
  console.log('========================================');
  console.log('🚀 RFID Time Attendance System');
  console.log('========================================');
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}`);
  console.log(`🔗 Socket.IO: ws://localhost:${PORT}`);
  console.log('========================================');

  // Initialize RFID reader
  await initializeRFIDReader();
  
  if (isUsingMockMode) {
    console.log('');
    console.log('📝 Mock Mode Commands:');
    console.log('   POST /api/attendance/simulate');
    console.log('   Body: { "uid": "1234567890" }');
    console.log('');
  }
  
  console.log('✅ Server is ready!');
  console.log('========================================');
});

// Graceful Shutdown
process.on('SIGINT', async () => {
  console.log('\n⚠️  Shutting down gracefully...');
  
  if (rfidReader) {
    await rfidReader.disconnect();
  }
  
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

module.exports = { app, server, io };
