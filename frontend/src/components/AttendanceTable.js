// src/components/AttendanceTable.js
// Reusable Table Component สำหรับแสดงข้อมูลการลงเวลา

import React from 'react';
import moment from 'moment';
import './AttendanceTable.css';

function AttendanceTable({ data, showDate = true, showEmployee = true }) {
  if (!data || data.length === 0) {
    return (
      <div className="attendance-table-empty">
        <div className="empty-icon">📋</div>
        <p>ไม่พบข้อมูล</p>
      </div>
    );
  }

  return (
    <div className="attendance-table-container">
      <table className="attendance-table">
        <thead>
          <tr>
            <th>ลำดับ</th>
            {showDate && <th>วันที่</th>}
            <th>เวลา</th>
            {showEmployee && (
              <>
                <th>รหัสพนักงาน</th>
                <th>ชื่อ-นามสกุล</th>
                <th>แผนก</th>
              </>
            )}
            <th>ประเภท</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => {
            const datetime = moment(item.scan_datetime);
            const scanType = item.scan_type;
            
            return (
              <tr key={item.id || index}>
                <td className="text-center">{index + 1}</td>
                
                {showDate && (
                  <td className="text-center">
                    {datetime.format('DD/MM/YYYY')}
                  </td>
                )}
                
                <td className="text-center time-cell">
                  {datetime.format('HH:mm:ss')}
                </td>

                {showEmployee && (
                  <>
                    <td className="text-center">
                      <span className="badge badge-code">
                        {item.employee_code}
                      </span>
                    </td>
                    <td>
                      <div className="employee-name-cell">
                        {item.name} {item.lastname}
                      </div>
                    </td>
                    <td>{item.department || '-'}</td>
                  </>
                )}

                <td className="text-center">
                  <span className={`badge badge-${scanType}`}>
                    {scanType === 'in' ? '🚪 เข้างาน' : '🏠 ออกงาน'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AttendanceTable;
