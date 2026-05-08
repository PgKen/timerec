// src/pages/Dashboard.js
// Dashboard Page - แสดงการสแกน Realtime และสถิติวันนี้

import React from 'react';
import { useApp } from '../context/AppContext';
import ScanIndicator from '../components/ScanIndicator';
import AttendanceTable from '../components/AttendanceTable';
import './Dashboard.css';

function Dashboard() {
  const { todayAttendance, todayStats, simulateScan } = useApp();

  // ฟังก์ชันสำหรับทดสอบการสแกน
  const handleTestScan = (uid) => {
    simulateScan(uid);
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>📊 Dashboard</h1>
        <div className="actions">
          <button 
            className="btn btn-secondary" 
            onClick={() => handleTestScan('1234567890')}
          >
            🧪 ทดสอบสแกน
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {todayStats && (
        <div className="stats-grid">
          <div className="stat-card success">
            <div className="label">พนักงานที่ลงเวลาวันนี้</div>
            <div className="value">{todayStats.total_employees || 0}</div>
          </div>

          <div className="stat-card info">
            <div className="label">การสแกนเข้างาน</div>
            <div className="value">{todayStats.total_in || 0}</div>
          </div>

          <div className="stat-card warning">
            <div className="label">การสแกนออกงาน</div>
            <div className="value">{todayStats.total_out || 0}</div>
          </div>
        </div>
      )}

      {/* Scan Indicator */}
      <div className="dashboard-section">
        <h2>สถานะการสแกนล่าสุด</h2>
        <ScanIndicator />
      </div>

      {/* Today's Attendance */}
      <div className="dashboard-section">
        <h2>รายการลงเวลาวันนี้</h2>
        {todayAttendance.length > 0 ? (
          <>
            <div className="attendance-count">
              พบ {todayAttendance.length} รายการ
            </div>
            <AttendanceTable 
              data={todayAttendance} 
              showDate={false}
              showEmployee={true}
            />
          </>
        ) : (
          <div className="no-data">
            <div className="no-data-icon">📋</div>
            <p>ยังไม่มีรายการลงเวลาวันนี้</p>
          </div>
        )}
      </div>

      {/* Test Section (สำหรับทดสอบระบบ) */}
      <div className="dashboard-section test-section">
        <h2>🧪 ทดสอบระบบ</h2>
        <p>กดปุ่มด้านล่างเพื่อจำลองการสแกนบัตร RFID</p>
        <div className="test-buttons">
          <button 
            className="btn btn-primary" 
            onClick={() => handleTestScan('1234567890')}
          >
            สแกนพนักงาน EMP001
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => handleTestScan('0987654321')}
          >
            สแกนพนักงาน EMP002
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => handleTestScan('1122334455')}
          >
            สแกนพนักงาน EMP003
          </button>
          <button 
            className="btn btn-danger" 
            onClick={() => handleTestScan('9999999999')}
          >
            บัตรไม่ถูกต้อง
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
