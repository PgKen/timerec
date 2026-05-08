// models/attendanceModel.js
// Database operations สำหรับตาราง attendance_logs

const db = require('../config/database');
const moment = require('moment-timezone');

// ตั้งค่า timezone เป็นไทย
moment.tz.setDefault(process.env.TZ || 'Asia/Bangkok');

class AttendanceModel {

  // บันทึกการสแกน (เข้า/ออก)
  static async createAttendanceLog(employeeId, uid, scanType) {
    try {
      const scanDatetime = moment().format('YYYY-MM-DD HH:mm:ss');
      
      const [result] = await db.query(
        `INSERT INTO attendance_logs (employee_id, uid, scan_type, scan_datetime) 
        VALUES (?, ?, ?, ?)`,
        [employeeId, uid, scanType, scanDatetime]
      );

      return {
        id: result.insertId,
        employee_id: employeeId,
        uid,
        scan_type: scanType,
        scan_datetime: scanDatetime
      };
    } catch (error) {
      throw error;
    }
  }

  // ดึงการสแกนล่าสุดของพนักงานในวันนี้
  static async getLatestScanToday(employeeId) {
    try {
      const today = moment().format('YYYY-MM-DD');
      
      const [rows] = await db.query(
        `SELECT * FROM attendance_logs 
        WHERE employee_id = ? 
        AND DATE(scan_datetime) = ? 
        ORDER BY scan_datetime DESC 
        LIMIT 1`,
        [employeeId, today]
      );

      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  // ดึงการสแกนล่าสุดของพนักงาน (ไม่จำกัดวัน)
  static async getLatestScan(employeeId) {
    try {
      const [rows] = await db.query(
        `SELECT * FROM attendance_logs 
        WHERE employee_id = ? 
        ORDER BY scan_datetime DESC 
        LIMIT 1`,
        [employeeId]
      );

      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  // ตรวจสอบว่ามีการสแกนซ้ำภายในระยะเวลาที่กำหนดหรือไม่ (debounce)
  static async checkRecentScan(employeeId, seconds = 5) {
    try {
      const [rows] = await db.query(
        `SELECT * FROM attendance_logs 
        WHERE employee_id = ? 
        AND scan_datetime > DATE_SUB(NOW(), INTERVAL ? SECOND)
        ORDER BY scan_datetime DESC 
        LIMIT 1`,
        [employeeId, seconds]
      );

      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  // ดึงประวัติการลงเวลาตามเงื่อนไข
  static async getAttendanceHistory(filters = {}) {
    try {
      let query = `
        SELECT al.*, 
               e.employee_code, e.name, e.lastname, e.department, e.position
        FROM attendance_logs al
        JOIN employees e ON al.employee_id = e.id
        WHERE 1=1
      `;
      const params = [];

      // Filter by date range
      if (filters.startDate) {
        query += ' AND DATE(al.scan_datetime) >= ?';
        params.push(filters.startDate);
      }
      if (filters.endDate) {
        query += ' AND DATE(al.scan_datetime) <= ?';
        params.push(filters.endDate);
      }

      // Filter by employee
      if (filters.employeeId) {
        query += ' AND al.employee_id = ?';
        params.push(filters.employeeId);
      }

      // Filter by scan type
      if (filters.scanType) {
        query += ' AND al.scan_type = ?';
        params.push(filters.scanType);
      }

      // Order and limit
      query += ' ORDER BY al.scan_datetime DESC';
      
      if (filters.limit) {
        query += ' LIMIT ?';
        params.push(parseInt(filters.limit));
      }

      const [rows] = await db.query(query, params);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  // ดึงข้อมูลการลงเวลาวันนี้
  static async getTodayAttendance() {
    try {
      const today = moment().format('YYYY-MM-DD');
      
      const [rows] = await db.query(
        `SELECT al.*, 
                e.employee_code, e.name, e.lastname, e.department, e.position
         FROM attendance_logs al
         JOIN employees e ON al.employee_id = e.id
         WHERE DATE(al.scan_datetime) = ?
         ORDER BY al.scan_datetime DESC`,
        [today]
      );

      return rows;
    } catch (error) {
      throw error;
    }
  }

  // ดึงสรุปการลงเวลารายวัน (จาก view)
  static async getDailySummary(filters = {}) {
    try {
      let query = 'SELECT * FROM daily_attendance_summary WHERE 1=1';
      const params = [];

      if (filters.startDate) {
        query += ' AND date >= ?';
        params.push(filters.startDate);
      }
      if (filters.endDate) {
        query += ' AND date <= ?';
        params.push(filters.endDate);
      }
      if (filters.employeeId) {
        query += ' AND employee_id = ?';
        params.push(filters.employeeId);
      }

      query += ' ORDER BY date DESC, employee_code';

      const [rows] = await db.query(query, params);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  // นับจำนวนพนักงานที่ลงเวลาวันนี้
  static async getTodayStats() {
    try {
      const today = moment().format('YYYY-MM-DD');
      
      const [rows] = await db.query(
        `SELECT 
          COUNT(DISTINCT employee_id) as total_employees,
          COUNT(CASE WHEN scan_type = 'in' THEN 1 END) as total_in,
          COUNT(CASE WHEN scan_type = 'out' THEN 1 END) as total_out
         FROM attendance_logs
         WHERE DATE(scan_datetime) = ?`,
        [today]
      );

      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // ลบข้อมูลการลงเวลา (สำหรับการแก้ไข)
  static async deleteAttendanceLog(id) {
    try {
      const [result] = await db.query(
        'DELETE FROM attendance_logs WHERE id = ?',
        [id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AttendanceModel;
