// src/components/ScanIndicator.js
// Component แสดงการสแกน RFID แบบ Realtime

import React from 'react';
import { useApp } from '../context/AppContext';
import './ScanIndicator.css';

function ScanIndicator() {
  const { latestScan } = useApp();

  if (!latestScan) {
    return (
      <div className="scan-indicator waiting">
        <div className="scan-icon">📡</div>
        <div className="scan-message">รอการสแกนบัตร RFID...</div>
      </div>
    );
  }

  return (
    <div className={`scan-indicator ${latestScan.success ? 'success' : 'error'}`}>
      <div className="scan-animation">
        <div className="ripple"></div>
        <div className="ripple"></div>
        <div className="ripple"></div>
      </div>

      <div className="scan-content">
        <div className="scan-status">
          {latestScan.success ? (
            <>
              <div className="status-icon">✅</div>
              <div className="status-text success">สแกนสำเร็จ</div>
            </>
          ) : (
            <>
              <div className="status-icon">❌</div>
              <div className="status-text error">ไม่สำเร็จ</div>
            </>
          )}
        </div>

        <div className="scan-message">{latestScan.message}</div>

        {latestScan.employee && (
          <div className="employee-info">
            <div className="employee-name">
              {latestScan.employee.name} {latestScan.employee.lastname}
            </div>
            <div className="employee-details">
              <span className="badge">{latestScan.employee.employee_code}</span>
              {latestScan.employee.department && (
                <span className="department">{latestScan.employee.department}</span>
              )}
            </div>
            {latestScan.scanTypeText && (
              <div className={`scan-type ${latestScan.scanType}`}>
                {latestScan.scanType === 'in' ? '🚪 เข้างาน' : '🏠 ออกงาน'}
              </div>
            )}
            {latestScan.datetime && (
              <div className="scan-time">⏰ {latestScan.datetime}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ScanIndicator;
