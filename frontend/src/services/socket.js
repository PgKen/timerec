// src/services/socket.js
// Socket.IO Client สำหรับ WebSocket realtime communication

import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:6001';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  // เชื่อมต่อกับ Socket.IO server
  connect() {
    if (this.socket && this.socket.connected) {
      console.log('Socket already connected');
      return this.socket;
    }

    console.log('Connecting to Socket.IO server:', SOCKET_URL);

    this.socket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity
    });

    // Event: เชื่อมต่อสำเร็จ
    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket.id);
    });

    // Event: การเชื่อมต่อขาด
    this.socket.on('disconnect', (reason) => {
      console.log('⚠️  Socket disconnected:', reason);
    });

    // Event: เกิด error
    this.socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error.message);
    });

    // Event: reconnect สำเร็จ
    this.socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 Socket reconnected after', attemptNumber, 'attempts');
    });

    return this.socket;
  }

  // ยกเลิกการเชื่อมต่อ
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      console.log('Socket disconnected');
    }
  }

  // ฟัง event จาก server
  on(eventName, callback) {
    if (!this.socket) {
      console.warn('Socket not connected. Call connect() first');
      return;
    }

    this.socket.on(eventName, callback);

    // เก็บ listener ไว้เพื่อสามารถ remove ได้
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, []);
    }
    this.listeners.get(eventName).push(callback);
  }

  // ลบ listener ของ event
  off(eventName, callback) {
    if (!this.socket) return;

    this.socket.off(eventName, callback);

    // ลบจาก listeners map
    if (this.listeners.has(eventName)) {
      const callbacks = this.listeners.get(eventName);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  // ส่ง event ไปยัง server
  emit(eventName, data) {
    if (!this.socket) {
      console.warn('Socket not connected. Call connect() first');
      return;
    }

    this.socket.emit(eventName, data);
  }

  // ตรวจสอบสถานะการเชื่อมต่อ
  isConnected() {
    return this.socket && this.socket.connected;
  }

  // ดึง socket instance
  getSocket() {
    return this.socket;
  }
}

// สร้าง singleton instance
const socketService = new SocketService();

export default socketService;
