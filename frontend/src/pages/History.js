// src/pages/History.js
// History Page - ประวัติการลงเวลา

import React, { useState, useEffect } from 'react';
import { attendanceAPI } from '../services/api';
import AttendanceTable from '../components/AttendanceTable';
import moment from 'moment';
import './History.css';

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: moment().startOf('month').format('YYYY-MM-DD'),
    endDate: moment().format('YYYY-MM-DD'),
    limit: 100
  });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getAttendanceHistory(filters);
      if (response.success) {
        setHistory(response.data);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
      alert('เกิดข้อผิดพลาดในการดึงข้อมูล');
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

  const handleSearch = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleReset = () => {
    setFilters({
      startDate: moment().startOf('month').format('YYYY-MM-DD'),
      endDate: moment().format('YYYY-MM-DD'),
      limit: 100
    });
    setTimeout(() => fetchHistory(), 100);
  };

  return (
    <div className="history-page">
      <div className="page-header">
        <h1>📋 ประวัติการลงเวลา</h1>
      </div>

      {/* Filter Form */}
      <div className="filter-section card">
        <h3>🔍 ค้นหาและกรองข้อมูล</h3>
        <form onSubmit={handleSearch}>
          <div className="filter-grid">
            <div className="form-group">
              <label className="form-label">วันที่เริ่มต้น</label>
              <input
                type="date"
                name="startDate"
                className="form-control"
                value={filters.startDate}
                onChange={handleFilterChange}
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
              />
            </div>

            <div className="form-group">
              <label className="form-label">จำนวนแสดง</label>
              <select
                name="limit"
                className="form-control"
                value={filters.limit}
                onChange={handleFilterChange}
              >
                <option value="50">50 รายการ</option>
                <option value="100">100 รายการ</option>
                <option value="200">200 รายการ</option>
                <option value="500">500 รายการ</option>
              </select>
            </div>
          </div>

          <div className="filter-actions">
            <button type="submit" className="btn btn-primary">
              🔍 ค้นหา
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              🔄 รีเซ็ต
            </button>
          </div>
        </form>
      </div>

      {/* Results */}
      <div className="results-section">
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>กำลังโหลดข้อมูล...</p>
          </div>
        ) : (
          <>
            <div className="results-header">
              <h3>ผลการค้นหา</h3>
              <div className="results-count">
                พบ <strong>{history.length}</strong> รายการ
              </div>
            </div>
            <AttendanceTable 
              data={history} 
              showDate={true}
              showEmployee={true}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default History;
