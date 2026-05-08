// src/pages/Reports.js
// Reports Page - รายงานสรุปการลงเวลา

import React, { useState } from 'react';
import { attendanceAPI } from '../services/api';
import moment from 'moment';
import './Reports.css';

function Reports() {
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: moment().startOf('month').format('YYYY-MM-DD'),
    endDate: moment().format('YYYY-MM-DD')
  });

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getAttendanceReport(filters);
      if (response.success) {
        setReportData(response.data);
      }
    } catch (error) {
      console.error('Error fetching report:', error);
      alert('เกิดข้อผิดพลาดในการสร้างรายงาน');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleGenerateReport = (e) => {
    e.preventDefault();
    fetchReport();
  };

  const formatWorkHours = (minutes) => {
    if (!minutes || minutes < 0) return '-';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours} ชม. ${mins} นาที`;
  };

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1>📊 รายงานสรุป</h1>
      </div>

      {/* Filter Form */}
      <div className="filter-section card">
        <h3>📅 เลือกช่วงเวลา</h3>
        <form onSubmit={handleGenerateReport}>
          <div className="date-range-grid">
            <div className="form-group">
              <label className="form-label">วันที่เริ่มต้น</label>
              <input
                type="date"
                name="startDate"
                className="form-control"
                value={filters.startDate}
                onChange={handleFilterChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">วันที่สิ้นสุด</label>
              <input
                type="date"
                name="endDate"
                className="form-control"
                value={filters.endDate}
                onChange={handleFilterChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            📊 สร้างรายงาน
          </button>
        </form>
      </div>

      {/* Results */}
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>กำลังสร้างรายงาน...</p>
        </div>
      ) : reportData.length > 0 ? (
        <div className="report-results card">
          <div className="report-header">
            <h3>รายงานประจำวันที่ {moment(filters.startDate).format('DD/MM/YYYY')} - {moment(filters.endDate).format('DD/MM/YYYY')}</h3>
            <div className="report-summary">
              จำนวนพนักงาน: <strong>{reportData.length}</strong> คน
            </div>
          </div>

          <div className="report-table-container">
            <table className="report-table">
              <thead>
                <tr>
                  <th>ลำดับ</th>
                  <th>วันที่</th>
                  <th>รหัสพนักงาน</th>
                  <th>ชื่อ-นามสกุล</th>
                  <th>แผนก</th>
                  <th>เวลาเข้า</th>
                  <th>เวลาออก</th>
                  <th>จำนวนครั้งเข้า</th>
                  <th>จำนวนครั้งออก</th>
                  <th>ชั่วโมงทำงาน</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((item, index) => (
                  <tr key={index}>
                    <td className="text-center">{index + 1}</td>
                    <td className="text-center">
                      {moment(item.date).format('DD/MM/YYYY')}
                    </td>
                    <td className="text-center">
                      <span className="badge badge-code">{item.employee_code}</span>
                    </td>
                    <td>{item.name} {item.lastname}</td>
                    <td>{item.department || '-'}</td>
                    <td className="text-center time-cell">
                      {item.first_in ? moment(item.first_in).format('HH:mm:ss') : '-'}
                    </td>
                    <td className="text-center time-cell">
                      {item.last_out ? moment(item.last_out).format('HH:mm:ss') : '-'}
                    </td>
                    <td className="text-center">{item.total_in || 0}</td>
                    <td className="text-center">{item.total_out || 0}</td>
                    <td className="text-center work-hours">
                      {formatWorkHours(item.work_minutes)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default Reports;
