// src/components/Navbar.js
// Navigation Bar Component

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import './Navbar.css';

function Navbar() {
  const location = useLocation();
  const { isSocketConnected } = useApp();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/">
            <h2>📡 RFID Attendance</h2>
          </Link>
        </div>

        <ul className="navbar-menu">
          <li className={isActive('/')}>
            <Link to="/">
              <span className="icon">🏠</span>
              <span>Dashboard</span>
            </Link>
          </li>
          <li className={isActive('/history')}>
            <Link to="/history">
              <span className="icon">📋</span>
              <span>ประวัติ</span>
            </Link>
          </li>
          <li className={isActive('/reports')}>
            <Link to="/reports">
              <span className="icon">📊</span>
              <span>รายงาน</span>
            </Link>
          </li>
          <li className={isActive('/employees')}>
            <Link to="/employees">
              <span className="icon">👥</span>
              <span>พนักงาน</span>
            </Link>
          </li>
        </ul>

        <div className="navbar-status">
          <div className={`status-indicator ${isSocketConnected ? 'connected' : 'disconnected'}`}>
            <span className="dot"></span>
            <span className="text">{isSocketConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
