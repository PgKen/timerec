// src/context/AppContext.js
// Global State Management ด้วย React Context API

import React, { createContext, useState, useContext, useEffect } from 'react';
import socketService from '../services/socket';
import { attendanceAPI } from '../services/api';

// สร้าง Context
const AppContext = createContext();

// Custom Hook สำหรับใช้ Context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

// Provider Component
export const AppProvider = ({ children }) => {
  // State
  const [latestScan, setLatestScan] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [todayStats, setTodayStats] = useState(null);
  const [notification, setNotification] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  // เชื่อมต่อ Socket.IO เมื่อ component mount
  useEffect(() => {
    // Connect to Socket.IO
    socketService.connect();

    // ฟัง event จาก Socket.IO
    socketService.on('connect', () => {
      console.log('Socket connected');
      setIsSocketConnected(true);
    });

    socketService.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsSocketConnected(false);
    });

    // ฟัง event 'rfid-scanned' จาก server
    socketService.on('rfid-scanned', (data) => {
      console.log('📡 Received RFID scan:', data);
      
      // อัปเดต latest scan
      setLatestScan(data);

      // แสดง notification
      if (data.success) {
        showNotification('success', data.message, data);
      } else {
        showNotification('error', data.message, data);
      }

      // รีเฟรชข้อมูลวันนี้
      fetchTodayData();
    });

    // Load ข้อมูลวันนี้ตอนเริ่มต้น
    fetchTodayData();

    // Cleanup เมื่อ component unmount
    return () => {
      socketService.disconnect();
    };
  }, []);

  // ฟังก์ชัน: ดึงข้อมูลการลงเวลาวันนี้
  const fetchTodayData = async () => {
    try {
      const response = await attendanceAPI.getTodayAttendance();
      if (response.success) {
        setTodayAttendance(response.data);
        setTodayStats(response.stats);
      }
    } catch (error) {
      console.error('Error fetching today data:', error);
    }
  };

  // ฟังก์ชัน: แสดง notification
  const showNotification = (type, message, data = null) => {
    setNotification({ type, message, data, timestamp: new Date() });

    // ซ่อน notification อัตโนมัติหลัง 5 วินาที
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // ฟังก์ชัน: ปิด notification
  const closeNotification = () => {
    setNotification(null);
  };

  // ฟังก์ชัน: จำลองการสแกน (สำหรับทดสอบ)
  const simulateScan = (uid) => {
    socketService.emit('simulate-scan', uid);
  };

  // ฟังก์ชัน: ล้างข้อมูล latest scan
  const clearLatestScan = () => {
    setLatestScan(null);
  };

  // Context value
  const value = {
    // State
    latestScan,
    todayAttendance,
    todayStats,
    notification,
    isSocketConnected,

    // Functions
    fetchTodayData,
    showNotification,
    closeNotification,
    simulateScan,
    clearLatestScan
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContext;
