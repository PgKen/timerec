// src/pages/Employees.js
// Employees Page - จัดการข้อมูลพนักงาน

import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';
import './Employees.css';

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    uid: '',
    employee_code: '',
    name: '',
    lastname: '',
    department: '',
    position: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAllEmployees();
      if (response.success) {
        setEmployees(response.data);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      alert('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleOpenModal = (employee = null) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData(employee);
    } else {
      setEditingEmployee(null);
      setFormData({
        uid: '',
        employee_code: '',
        name: '',
        lastname: '',
        department: '',
        position: '',
        phone: '',
        email: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingEmployee) {
        // Update
        await employeeAPI.updateEmployee(editingEmployee.id, formData);
        alert('อัปเดตข้อมูลพนักงานสำเร็จ');
      } else {
        // Create
        await employeeAPI.createEmployee(formData);
        alert('เพิ่มพนักงานสำเร็จ');
      }
      
      handleCloseModal();
      fetchEmployees();
    } catch (error) {
      console.error('Error saving employee:', error);
      alert(error.message || 'เกิดข้อผิดพลาด');
    }
  };

  const handleDelete = async (employee) => {
    if (!window.confirm(`ต้องการลบพนักงาน ${employee.name} ${employee.lastname} หรือไม่?`)) {
      return;
    }

    try {
      await employeeAPI.deleteEmployee(employee.id);
      alert('ลบพนักงานสำเร็จ');
      fetchEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert('เกิดข้อผิดพลาดในการลบพนักงาน');
    }
  };

  return (
    <div className="employees-page">
      <div className="page-header">
        <h1>👥 จัดการพนักงาน</h1>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          ➕ เพิ่มพนักงาน
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      ) : (
        <div className="employees-grid">
          {employees.map((emp) => (
            <div key={emp.id} className="employee-card">
              <div className="employee-header">
                <div className="employee-avatar">👤</div>
                <div className="employee-code">{emp.employee_code}</div>
              </div>
              <div className="employee-body">
                <h3>{emp.name} {emp.lastname}</h3>
                <div className="employee-details">
                  {emp.department && (
                    <div className="detail-item">
                      <span className="icon">🏢</span>
                      <span>{emp.department}</span>
                    </div>
                  )}
                  {emp.position && (
                    <div className="detail-item">
                      <span className="icon">💼</span>
                      <span>{emp.position}</span>
                    </div>
                  )}
                  {emp.phone && (
                    <div className="detail-item">
                      <span className="icon">📞</span>
                      <span>{emp.phone}</span>
                    </div>
                  )}
                  <div className="detail-item uid">
                    <span className="icon">🏷️</span>
                    <span className="uid-value">{emp.uid}</span>
                  </div>
                </div>
              </div>
              <div className="employee-actions">
                <button 
                  className="btn-edit" 
                  onClick={() => handleOpenModal(emp)}
                >
                  ✏️ แก้ไข
                </button>
                <button 
                  className="btn-delete" 
                  onClick={() => handleDelete(emp)}
                >
                  🗑️ ลบ
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingEmployee ? '✏️ แก้ไขพนักงาน' : '➕ เพิ่มพนักงาน'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">RFID UID *</label>
                  <input
                    type="text"
                    name="uid"
                    className="form-control"
                    value={formData.uid}
                    onChange={handleInputChange}
                    required
                    placeholder="1234567890"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">รหัสพนักงาน *</label>
                  <input
                    type="text"
                    name="employee_code"
                    className="form-control"
                    value={formData.employee_code}
                    onChange={handleInputChange}
                    required
                    placeholder="EMP001"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">ชื่อ *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">นามสกุล *</label>
                  <input
                    type="text"
                    name="lastname"
                    className="form-control"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">แผนก</label>
                  <input
                    type="text"
                    name="department"
                    className="form-control"
                    value={formData.department}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">ตำแหน่ง</label>
                  <input
                    type="text"
                    name="position"
                    className="form-control"
                    value={formData.position}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">เบอร์โทร</label>
                  <input
                    type="text"
                    name="phone"
                    className="form-control"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">อีเมล</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEmployee ? 'บันทึก' : 'เพิ่มพนักงาน'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
