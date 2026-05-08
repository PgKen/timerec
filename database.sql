-- ========================================
-- RFID Time Attendance System Database
-- ========================================

CREATE DATABASE IF NOT EXISTS time_attendance;
USE time_attendance;

-- ========================================
-- Table: employees
-- เก็บข้อมูลพนักงานและ RFID UID
-- ========================================
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uid VARCHAR(20) UNIQUE NOT NULL COMMENT 'RFID UID from card',
  employee_code VARCHAR(20) UNIQUE NOT NULL COMMENT 'รหัสพนักงาน',
  name VARCHAR(100) NOT NULL COMMENT 'ชื่อ',
  lastname VARCHAR(100) NOT NULL COMMENT 'นามสกุล',
  department VARCHAR(100) DEFAULT NULL COMMENT 'แผนก',
  position VARCHAR(100) DEFAULT NULL COMMENT 'ตำแหน่ง',
  phone VARCHAR(20) DEFAULT NULL COMMENT 'เบอร์โทร',
  email VARCHAR(100) DEFAULT NULL COMMENT 'อีเมล',
  is_active BOOLEAN DEFAULT TRUE COMMENT 'สถานะเปิดใช้งาน',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_uid (uid),
  INDEX idx_employee_code (employee_code),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Table: attendance_logs
-- เก็บบันทึกการสแกนบัตร (เข้า/ออก)
-- ========================================
CREATE TABLE IF NOT EXISTS attendance_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL COMMENT 'FK to employees',
  uid VARCHAR(20) NOT NULL COMMENT 'RFID UID',
  scan_type ENUM('in', 'out') NOT NULL COMMENT 'ประเภทการสแกน: in=เข้างาน, out=ออกงาน',
  scan_datetime DATETIME NOT NULL COMMENT 'วันเวลาที่สแกน',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  INDEX idx_employee_id (employee_id),
  INDEX idx_uid (uid),
  INDEX idx_scan_datetime (scan_datetime),
  INDEX idx_scan_type (scan_type),
  INDEX idx_date (scan_datetime)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- View: daily_attendance_summary
-- สรุปการลงเวลารายวัน (เวลาเข้า-ออก)
-- ========================================
CREATE OR REPLACE VIEW daily_attendance_summary AS
SELECT 
  DATE(scan_datetime) as date,
  e.id as employee_id,
  e.employee_code,
  e.name,
  e.lastname,
  e.department,
  MIN(CASE WHEN scan_type = 'in' THEN scan_datetime END) as first_in,
  MAX(CASE WHEN scan_type = 'out' THEN scan_datetime END) as last_out,
  COUNT(CASE WHEN scan_type = 'in' THEN 1 END) as total_in,
  COUNT(CASE WHEN scan_type = 'out' THEN 1 END) as total_out,
  TIMESTAMPDIFF(MINUTE, 
    MIN(CASE WHEN scan_type = 'in' THEN scan_datetime END),
    MAX(CASE WHEN scan_type = 'out' THEN scan_datetime END)
  ) as work_minutes
FROM attendance_logs al
JOIN employees e ON al.employee_id = e.id
GROUP BY DATE(scan_datetime), e.id, e.employee_code, e.name, e.lastname, e.department;

-- ========================================
-- Sample Data for Testing
-- ========================================

-- Insert sample employees
INSERT INTO employees (uid, employee_code, name, lastname, department, position, phone, email) VALUES
('1234567890', 'EMP001', 'สมชาย', 'ใจดี', 'IT', 'Developer', '081-234-5678', 'somchai@example.com'),
('0987654321', 'EMP002', 'สมหญิง', 'รักสะอาด', 'HR', 'Manager', '082-345-6789', 'somying@example.com'),
('1122334455', 'EMP003', 'วิชัย', 'ขยัน', 'Sales', 'Sales Executive', '083-456-7890', 'wichai@example.com'),
('5544332211', 'EMP004', 'ประภา', 'สดใส', 'Marketing', 'Marketing Specialist', '084-567-8901', 'prapa@example.com'),
('6677889900', 'EMP005', 'ธนา', 'เจริญ', 'Finance', 'Accountant', '085-678-9012', 'tana@example.com');

-- Insert sample attendance logs (สำหรับทดสอบ)
-- วันที่ 2026-05-08 (วันนี้)
INSERT INTO attendance_logs (employee_id, uid, scan_type, scan_datetime) VALUES
(1, '1234567890', 'in', '2026-05-08 08:30:00'),
(1, '1234567890', 'out', '2026-05-08 17:30:00'),
(2, '0987654321', 'in', '2026-05-08 08:45:00'),
(2, '0987654321', 'out', '2026-05-08 18:00:00'),
(3, '1122334455', 'in', '2026-05-08 09:00:00');

-- วันที่ 2026-05-07 (เมื่อวาน)
INSERT INTO attendance_logs (employee_id, uid, scan_type, scan_datetime) VALUES
(1, '1234567890', 'in', '2026-05-07 08:25:00'),
(1, '1234567890', 'out', '2026-05-07 17:45:00'),
(2, '0987654321', 'in', '2026-05-07 08:50:00'),
(2, '0987654321', 'out', '2026-05-07 17:55:00'),
(3, '1122334455', 'in', '2026-05-07 09:10:00'),
(3, '1122334455', 'out', '2026-05-07 18:15:00');

-- ========================================
-- Useful Queries
-- ========================================

-- Query: รายการพนักงานที่ลงเวลาวันนี้
-- SELECT * FROM daily_attendance_summary WHERE date = CURDATE();

-- Query: ประวัติการลงเวลาของพนักงานคนหนึ่ง
-- SELECT al.*, e.name, e.lastname FROM attendance_logs al 
-- JOIN employees e ON al.employee_id = e.id 
-- WHERE e.employee_code = 'EMP001' 
-- ORDER BY scan_datetime DESC;

-- Query: พนักงานที่ยังไม่ออกงาน (สแกนเข้าแล้วแต่ยังไม่ออก)
-- SELECT DISTINCT e.* FROM employees e
-- JOIN attendance_logs al ON e.id = al.employee_id
-- WHERE DATE(al.scan_datetime) = CURDATE()
-- AND al.scan_type = 'in'
-- AND NOT EXISTS (
--   SELECT 1 FROM attendance_logs al2 
--   WHERE al2.employee_id = e.id 
--   AND DATE(al2.scan_datetime) = CURDATE()
--   AND al2.scan_type = 'out'
--   AND al2.scan_datetime > al.scan_datetime
-- );
