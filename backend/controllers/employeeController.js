// controllers/employeeController.js
// Business Logic สำหรับการจัดการข้อมูลพนักงาน

const EmployeeModel = require('../models/employeeModel');

class EmployeeController {

  // ดึงรายชื่อพนักงานทั้งหมด
  static async getAllEmployees(req, res) {
    try {
      const employees = await EmployeeModel.getAllEmployees();
      
      res.json({
        success: true,
        count: employees.length,
        data: employees
      });

    } catch (error) {
      console.error('Error getting employees:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
        error: error.message
      });
    }
  }

  // ดึงข้อมูลพนักงานจาก UID
  static async getEmployeeByUID(req, res) {
    try {
      const { uid } = req.params;
      const employee = await EmployeeModel.getEmployeeByUID(uid);

      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบพนักงาน'
        });
      }

      res.json({
        success: true,
        data: employee
      });

    } catch (error) {
      console.error('Error getting employee by UID:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
        error: error.message
      });
    }
  }

  // ดึงข้อมูลพนักงานจาก ID
  static async getEmployeeById(req, res) {
    try {
      const { id } = req.params;
      const employee = await EmployeeModel.getEmployeeById(id);

      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบพนักงาน'
        });
      }

      res.json({
        success: true,
        data: employee
      });

    } catch (error) {
      console.error('Error getting employee by ID:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
        error: error.message
      });
    }
  }

  // เพิ่มพนักงานใหม่
  static async createEmployee(req, res) {
    try {
      const employeeData = req.body;

      // Validation
      if (!employeeData.uid || !employeeData.employee_code || !employeeData.name || !employeeData.lastname) {
        return res.status(400).json({
          success: false,
          message: 'กรุณากรอกข้อมูลให้ครบถ้วน (uid, employee_code, name, lastname)'
        });
      }

      const newEmployee = await EmployeeModel.createEmployee(employeeData);

      res.status(201).json({
        success: true,
        message: 'เพิ่มพนักงานสำเร็จ',
        data: newEmployee
      });

    } catch (error) {
      console.error('Error creating employee:', error);
      
      if (error.message.includes('ซ้ำ')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการเพิ่มพนักงาน',
        error: error.message
      });
    }
  }

  // อัปเดตข้อมูลพนักงาน
  static async updateEmployee(req, res) {
    try {
      const { id } = req.params;
      const employeeData = req.body;

      const updated = await EmployeeModel.updateEmployee(id, employeeData);

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบพนักงาน'
        });
      }

      res.json({
        success: true,
        message: 'อัปเดตข้อมูลพนักงานสำเร็จ'
      });

    } catch (error) {
      console.error('Error updating employee:', error);
      
      if (error.message.includes('ซ้ำ')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูล',
        error: error.message
      });
    }
  }

  // ลบพนักงาน
  static async deleteEmployee(req, res) {
    try {
      const { id } = req.params;
      const deleted = await EmployeeModel.deleteEmployee(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบพนักงาน'
        });
      }

      res.json({
        success: true,
        message: 'ลบพนักงานสำเร็จ'
      });

    } catch (error) {
      console.error('Error deleting employee:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการลบพนักงาน',
        error: error.message
      });
    }
  }

  // ค้นหาพนักงาน
  static async searchEmployees(req, res) {
    try {
      const { q } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'กรุณาระบุคำค้นหา'
        });
      }

      const employees = await EmployeeModel.searchEmployees(q);

      res.json({
        success: true,
        count: employees.length,
        data: employees
      });

    } catch (error) {
      console.error('Error searching employees:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการค้นหา',
        error: error.message
      });
    }
  }
}

module.exports = EmployeeController;
