// models/employeeModel.js
// Database operations สำหรับตาราง employees

const db = require('../config/database');

class EmployeeModel {
  
  // ดึงข้อมูลพนักงานทั้งหมด
  static async getAllEmployees() {
    try {
      const [rows] = await db.query(
        'SELECT * FROM employees WHERE is_active = TRUE ORDER BY employee_code'
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }

  // ดึงข้อมูลพนักงานจาก UID
  static async getEmployeeByUID(uid) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM employees WHERE uid = ? AND is_active = TRUE',
        [uid]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  // ดึงข้อมูลพนักงานจาก ID
  static async getEmployeeById(id) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM employees WHERE id = ?',
        [id]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  // ดึงข้อมูลพนักงานจาก employee_code
  static async getEmployeeByCode(employeeCode) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM employees WHERE employee_code = ?',
        [employeeCode]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  // เพิ่มพนักงานใหม่
  static async createEmployee(employeeData) {
    try {
      const {
        uid,
        employee_code,
        name,
        lastname,
        department,
        position,
        phone,
        email
      } = employeeData;

      const [result] = await db.query(
        `INSERT INTO employees 
        (uid, employee_code, name, lastname, department, position, phone, email) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [uid, employee_code, name, lastname, department, position, phone, email]
      );

      return {
        id: result.insertId,
        ...employeeData
      };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('UID หรือรหัสพนักงานซ้ำ');
      }
      throw error;
    }
  }

  // อัปเดตข้อมูลพนักงาน
  static async updateEmployee(id, employeeData) {
    try {
      const {
        uid,
        employee_code,
        name,
        lastname,
        department,
        position,
        phone,
        email,
        is_active
      } = employeeData;

      const [result] = await db.query(
        `UPDATE employees 
        SET uid = ?, employee_code = ?, name = ?, lastname = ?, 
            department = ?, position = ?, phone = ?, email = ?, is_active = ?
        WHERE id = ?`,
        [uid, employee_code, name, lastname, department, position, phone, email, is_active, id]
      );

      return result.affectedRows > 0;
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('UID หรือรหัสพนักงานซ้ำ');
      }
      throw error;
    }
  }

  // ลบพนักงาน (soft delete)
  static async deleteEmployee(id) {
    try {
      const [result] = await db.query(
        'UPDATE employees SET is_active = FALSE WHERE id = ?',
        [id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // ค้นหาพนักงาน
  static async searchEmployees(searchTerm) {
    try {
      const [rows] = await db.query(
        `SELECT * FROM employees 
        WHERE is_active = TRUE 
        AND (name LIKE ? OR lastname LIKE ? OR employee_code LIKE ? OR department LIKE ?)
        ORDER BY employee_code`,
        [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]
      );
      return rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = EmployeeModel;
