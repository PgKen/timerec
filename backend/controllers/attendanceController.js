// controllers/attendanceController.js
// Business Logic สำหรับการลงเวลา

const EmployeeModel = require('../models/employeeModel');
const AttendanceModel = require('../models/attendanceModel');
const moment = require('moment-timezone');

class AttendanceController {

  // ประมวลผลการสแกน RFID
  static async processRFIDScan(uid) {
    try {
      // 1. ค้นหาพนักงานจาก UID
      const employee = await EmployeeModel.getEmployeeByUID(uid);
      
      if (!employee) {
        return {
          success: false,
          message: 'ไม่พบพนักงานที่ใช้บัตรนี้',
          uid: uid
        };
      }

      // 2. ตรวจสอบว่ามีการสแกนซ้ำภายใน debounce time หรือไม่
      const debounceSeconds = parseInt(process.env.SCAN_DEBOUNCE_SECONDS || 5);
      const recentScan = await AttendanceModel.checkRecentScan(employee.id, debounceSeconds);
      
      if (recentScan) {
        return {
          success: false,
          message: `กรุณารอ ${debounceSeconds} วินาที ก่อนสแกนอีกครั้ง`,
          employee: {
            name: employee.name,
            lastname: employee.lastname,
            employee_code: employee.employee_code
          },
          lastScan: recentScan
        };
      }

      // 3. กำหนดประเภทการสแกน (in หรือ out)
      const latestScanToday = await AttendanceModel.getLatestScanToday(employee.id);
      let scanType = 'in'; // default เป็น in
      
      if (latestScanToday) {
        // ถ้ามีการสแกนวันนี้แล้ว ให้สลับ in/out
        scanType = latestScanToday.scan_type === 'in' ? 'out' : 'in';
      }

      // 4. บันทึกการสแกนลงฐานข้อมูล
      const attendanceLog = await AttendanceModel.createAttendanceLog(
        employee.id,
        uid,
        scanType
      );

      // 5. ส่งผลลัพธ์กลับ
      return {
        success: true,
        message: scanType === 'in' ? 'ลงเวลาเข้างานสำเร็จ' : 'ลงเวลาออกงานสำเร็จ',
        scanType: scanType,
        scanTypeText: scanType === 'in' ? 'เข้างาน' : 'ออกงาน',
        datetime: moment(attendanceLog.scan_datetime).format('DD/MM/YYYY HH:mm:ss'),
        employee: {
          id: employee.id,
          name: employee.name,
          lastname: employee.lastname,
          employee_code: employee.employee_code,
          department: employee.department,
          position: employee.position
        },
        attendanceLog: attendanceLog
      };

    } catch (error) {
      console.error('Error processing RFID scan:', error);
      return {
        success: false,
        message: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล',
        error: error.message
      };
    }
  }

  // ดึงประวัติการลงเวลา
  static async getAttendanceHistory(req, res) {
    try {
      const {
        startDate,
        endDate,
        employeeId,
        scanType,
        limit
      } = req.query;

      const filters = {};
      if (startDate) filters.startDate = startDate;
      if (endDate) filters.endDate = endDate;
      if (employeeId) filters.employeeId = employeeId;
      if (scanType) filters.scanType = scanType;
      if (limit) filters.limit = limit;

      const history = await AttendanceModel.getAttendanceHistory(filters);

      res.json({
        success: true,
        count: history.length,
        data: history
      });

    } catch (error) {
      console.error('Error getting attendance history:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
        error: error.message
      });
    }
  }

  // ดึงข้อมูลการลงเวลาวันนี้
  static async getTodayAttendance(req, res) {
    try {
      const attendance = await AttendanceModel.getTodayAttendance();
      const stats = await AttendanceModel.getTodayStats();

      res.json({
        success: true,
        date: moment().format('YYYY-MM-DD'),
        stats: stats,
        data: attendance
      });

    } catch (error) {
      console.error('Error getting today attendance:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
        error: error.message
      });
    }
  }

  // ดึงรายงานสรุป
  static async getAttendanceReport(req, res) {
    try {
      const {
        startDate,
        endDate,
        employeeId
      } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({
          success: false,
          message: 'กรุณาระบุวันที่เริ่มต้นและวันที่สิ้นสุด'
        });
      }

      const filters = { startDate, endDate };
      if (employeeId) filters.employeeId = employeeId;

      const summary = await AttendanceModel.getDailySummary(filters);

      res.json({
        success: true,
        startDate: startDate,
        endDate: endDate,
        count: summary.length,
        data: summary
      });

    } catch (error) {
      console.error('Error getting attendance report:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการสร้างรายงาน',
        error: error.message
      });
    }
  }

  // จำลองการสแกน (สำหรับทดสอบ)
  static async simulateScan(req, res) {
    try {
      const { uid } = req.body;

      if (!uid) {
        return res.status(400).json({
          success: false,
          message: 'กรุณาระบุ UID'
        });
      }

      const result = await AttendanceController.processRFIDScan(uid);
      
      // ส่ง event ผ่าน WebSocket (จะทำใน server.js)
      if (req.io && result.success) {
        req.io.emit('rfid-scanned', result);
      }

      res.json(result);

    } catch (error) {
      console.error('Error simulating scan:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาด',
        error: error.message
      });
    }
  }
}

module.exports = AttendanceController;
