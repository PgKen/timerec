// src/services/api.js
// Axios HTTP Client สำหรับเรียก REST API

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:6001/api';

// สร้าง axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor (สำหรับเพิ่ม token หรือ log ได้ในอนาคต)
api.interceptors.request.use(
  (config) => {
    // ถ้ามี token สามารถเพิ่มได้ที่นี่
    // config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor (สำหรับจัดการ error)
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response) {
      // Server ตอบกลับมาแต่มี error status
      console.error('API Error:', error.response.data);
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Request ถูกส่งแต่ไม่ได้รับ response
      console.error('Network Error:', error.message);
      return Promise.reject({ message: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้' });
    } else {
      // เกิด error อื่นๆ
      console.error('Error:', error.message);
      return Promise.reject({ message: error.message });
    }
  }
);

// ========================================
// Employee API
// ========================================

export const employeeAPI = {
  // ดึงรายชื่อพนักงานทั้งหมด
  getAllEmployees: () => api.get('/employees'),

  // ดึงข้อมูลพนักงานจาก ID
  getEmployeeById: (id) => api.get(`/employees/${id}`),

  // ดึงข้อมูลพนักงานจาก UID
  getEmployeeByUID: (uid) => api.get(`/employees/uid/${uid}`),

  // ค้นหาพนักงาน
  searchEmployees: (keyword) => api.get(`/employees/search?q=${keyword}`),

  // เพิ่มพนักงานใหม่
  createEmployee: (data) => api.post('/employees', data),

  // อัปเดตข้อมูลพนักงาน
  updateEmployee: (id, data) => api.put(`/employees/${id}`, data),

  // ลบพนักงาน
  deleteEmployee: (id) => api.delete(`/employees/${id}`)
};

// ========================================
// Attendance API
// ========================================

export const attendanceAPI = {
  // ดึงข้อมูลการลงเวลาวันนี้
  getTodayAttendance: () => api.get('/attendance/today'),

  // ดึงประวัติการลงเวลา
  getAttendanceHistory: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/attendance/history${queryString ? `?${queryString}` : ''}`);
  },

  // ดึงรายงานสรุป
  getAttendanceReport: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/attendance/report${queryString ? `?${queryString}` : ''}`);
  },

  // จำลองการสแกน (สำหรับทดสอบ)
  simulateScan: (uid) => api.post('/attendance/simulate', { uid })
};

// ========================================
// System API
// ========================================

export const systemAPI = {
  // ตรวจสอบสถานะ API
  healthCheck: () => api.get('/health')
};

export default api;
