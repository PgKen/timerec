// routes/api.js
// API Routes สำหรับ REST API

const express = require('express');
const router = express.Router();
const EmployeeController = require('../controllers/employeeController');
const AttendanceController = require('../controllers/attendanceController');

// ========================================
// Employee Routes
// ========================================

// GET /api/employees - ดึงรายชื่อพนักงานทั้งหมด
router.get('/employees', EmployeeController.getAllEmployees);

// GET /api/employees/search?q=keyword - ค้นหาพนักงาน
router.get('/employees/search', EmployeeController.searchEmployees);

// GET /api/employees/uid/:uid - ดึงข้อมูลพนักงานจาก UID
router.get('/employees/uid/:uid', EmployeeController.getEmployeeByUID);

// GET /api/employees/:id - ดึงข้อมูลพนักงานจาก ID
router.get('/employees/:id', EmployeeController.getEmployeeById);

// POST /api/employees - เพิ่มพนักงานใหม่
router.post('/employees', EmployeeController.createEmployee);

// PUT /api/employees/:id - อัปเดตข้อมูลพนักงาน
router.put('/employees/:id', EmployeeController.updateEmployee);

// DELETE /api/employees/:id - ลบพนักงาน
router.delete('/employees/:id', EmployeeController.deleteEmployee);

// ========================================
// Attendance Routes
// ========================================

// GET /api/attendance/today - ดึงข้อมูลการลงเวลาวันนี้
router.get('/attendance/today', AttendanceController.getTodayAttendance);

// GET /api/attendance/history - ดึงประวัติการลงเวลา
// Query params: startDate, endDate, employeeId, scanType, limit
router.get('/attendance/history', AttendanceController.getAttendanceHistory);

// GET /api/attendance/report - ดึงรายงานสรุป
// Query params: startDate, endDate, employeeId (required: startDate, endDate)
router.get('/attendance/report', AttendanceController.getAttendanceReport);

// POST /api/attendance/simulate - จำลองการสแกน (สำหรับทดสอบ)
router.post('/attendance/simulate', AttendanceController.simulateScan);

// ========================================
// Health Check Route
// ========================================

// GET /api/health - ตรวจสอบสถานะ API
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

module.exports = router;
