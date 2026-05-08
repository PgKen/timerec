// src/components/Notification.js
// Notification/Alert Component

import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import './Notification.css';

function Notification() {
  const { notification, closeNotification } = useApp();

  useEffect(() => {
    // ปิด notification อัตโนมัติหลัง 5 วินาที
    if (notification) {
      const timer = setTimeout(() => {
        closeNotification();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [notification, closeNotification]);

  if (!notification) return null;

  const { type, message, data } = notification;

  return (
    <div className={`notification notification-${type}`}>
      <div className="notification-content">
        <div className="notification-icon">
          {type === 'success' && '✅'}
          {type === 'error' && '❌'}
          {type === 'info' && 'ℹ️'}
          {type === 'warning' && '⚠️'}
        </div>

        <div className="notification-body">
          <div className="notification-message">{message}</div>
          
          {data && data.employee && (
            <div className="notification-details">
              <p>
                <strong>{data.employee.name} {data.employee.lastname}</strong>
                {' '}({data.employee.employee_code})
              </p>
              {data.scanTypeText && (
                <p>ประเภท: <span className="badge">{data.scanTypeText}</span></p>
              )}
              {data.datetime && (
                <p>เวลา: {data.datetime}</p>
              )}
            </div>
          )}
        </div>

        <button 
          className="notification-close" 
          onClick={closeNotification}
          aria-label="Close notification"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default Notification;
