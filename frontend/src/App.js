// src/App.js
// Main Application Component with Routing

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Notification from './components/Notification';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Reports from './pages/Reports';
import Employees from './pages/Employees';
import './App.css';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Notification />
          
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/history" element={<History />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/employees" element={<Employees />} />
            </Routes>
          </main>

          <footer className="footer">
            <p>&copy; 2026 RFID Time Attendance System</p>
          </footer>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
