// config/database.js
// MySQL Database Connection Pool Configuration

const mysql = require('mysql2');
require('dotenv').config();

// สร้าง connection pool สำหรับ MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'time_attendance',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// ใช้ promise wrapper สำหรับ async/await
const promisePool = pool.promise();

// ทดสอบ connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    if (err.code === 'ECONNREFUSED') {
      console.error('   Please make sure MySQL server is running');
    } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   Please check your database credentials in .env file');
    } else if (err.code === 'ER_BAD_DB_ERROR') {
      console.error('   Database does not exist. Please run database.sql first');
    }
  } else {
    console.log('✅ Database connected successfully');
    connection.release();
  }
});

// Export promise pool สำหรับใช้งาน
module.exports = promisePool;
