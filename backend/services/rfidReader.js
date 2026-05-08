// services/rfidReader.js
// RFID Reader Service สำหรับอ่านข้อมูลจาก RDM6300 ผ่าน Serial Port

const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const EventEmitter = require('events');

class RFIDReader extends EventEmitter {
  constructor(portPath, baudRate = 9600) {
    super();
    this.portPath = portPath;
    this.baudRate = baudRate;
    this.port = null;
    this.parser = null;
    this.isConnected = false;
    this.lastUID = null;
    this.lastReadTime = null;
  }

  // เปิด Serial Port และเริ่มอ่านข้อมูล
  async connect() {
    try {
      console.log(`🔌 Connecting to RFID reader on ${this.portPath}...`);

      this.port = new SerialPort({
        path: this.portPath,
        baudRate: this.baudRate,
        dataBits: 8,
        parity: 'none',
        stopBits: 1,
        autoOpen: false
      });

      // ใช้ ReadlineParser สำหรับอ่านข้อมูลทีละบรรทัด
      this.parser = this.port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

      // เปิด port
      await new Promise((resolve, reject) => {
        this.port.open((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      this.isConnected = true;
      console.log('✅ RFID reader connected successfully');

      // ฟังข้อมูลที่อ่านได้
      this.parser.on('data', (data) => {
        this.handleData(data);
      });

      // จัดการ error
      this.port.on('error', (err) => {
        console.error('❌ Serial port error:', err.message);
        this.emit('error', err);
      });

      // จัดการ disconnect
      this.port.on('close', () => {
        console.log('⚠️  Serial port closed');
        this.isConnected = false;
        this.emit('disconnect');
        
        // พยายาม reconnect หลังจาก 5 วินาที
        setTimeout(() => {
          if (!this.isConnected) {
            console.log('🔄 Attempting to reconnect...');
            this.connect().catch(console.error);
          }
        }, 5000);
      });

      this.emit('connected');
      
    } catch (error) {
      console.error('❌ Failed to connect to RFID reader:', error.message);
      this.isConnected = false;
      
      // ถ้าเป็น Windows และไม่พบ COM port ให้แสดงคำแนะนำ
      if (error.message.includes('File not found') || error.message.includes('cannot open')) {
        console.log('💡 Tips:');
        console.log('   - Check if RFID reader is connected');
        console.log('   - On Windows: Check COM port in Device Manager');
        console.log('   - On Linux/Raspberry Pi: Check /dev/serial0 or /dev/ttyUSB0');
        console.log('   - Make sure you have permission to access the serial port');
        console.log('   - Update SERIAL_PORT in .env file');
      }
      
      throw error;
    }
  }

  // ประมวลผลข้อมูลที่อ่านได้จาก RFID
  handleData(data) {
    try {
      const dataStr = data.toString().trim();
      
      // RDM6300 ส่งข้อมูล 14 bytes: STX(0x02) + 10 bytes data (ASCII hex) + 2 bytes checksum + ETX(0x03)
      // แต่บางครั้งส่งมาเป็น hex string โดยตรง
      
      if (dataStr.length === 0) return;

      // Parse UID จากข้อมูล
      let uid = this.parseUID(dataStr);
      
      if (uid) {
        // ป้องกันการอ่านซ้ำภายในเวลาสั้นๆ (debounce)
        const now = Date.now();
        if (this.lastUID === uid && this.lastReadTime && (now - this.lastReadTime) < 2000) {
          return; // อ่านซ้ำภายใน 2 วินาที ไม่ทำอะไร
        }

        this.lastUID = uid;
        this.lastReadTime = now;

        console.log(`📡 RFID scanned: ${uid}`);
        this.emit('rfid-scanned', uid);
      }
    } catch (error) {
      console.error('Error handling RFID data:', error.message);
    }
  }

  // Parse UID จากข้อมูลที่อ่านได้
  parseUID(dataStr) {
    try {
      // ลบ whitespace และตัวอักษรที่ไม่ต้องการ
      let cleaned = dataStr.replace(/\s+/g, '').toUpperCase();
      
      // ถ้าเป็น hex string ความยาว 10-14 ตัวอักษร
      if (/^[0-9A-F]{10,14}$/.test(cleaned)) {
        // ถ้ายาวกว่า 10 ให้ตัดเอาแค่ 10 ตัวกลาง (ข้าม STX และ checksum)
        if (cleaned.length === 12) {
          return cleaned.substring(1, 11); // ตัดตัวแรกและตัวสุดท้าย
        } else if (cleaned.length === 14) {
          return cleaned.substring(2, 12); // ตัด STX และ checksum + ETX
        } else if (cleaned.length === 10) {
          return cleaned;
        }
      }
      
      // ถ้าเป็นข้อมูล hex ที่มี STX (02) และ ETX (03)
      if (cleaned.startsWith('02') && cleaned.endsWith('03') && cleaned.length >= 14) {
        return cleaned.substring(2, 12);
      }

      return null;
    } catch (error) {
      console.error('Error parsing UID:', error.message);
      return null;
    }
  }

  // ปิด Serial Port
  async disconnect() {
    if (this.port && this.port.isOpen) {
      await new Promise((resolve) => {
        this.port.close((err) => {
          if (err) console.error('Error closing port:', err);
          this.isConnected = false;
          resolve();
        });
      });
      console.log('Serial port closed');
    }
  }

  // ตรวจสอบสถานะการเชื่อมต่อ
  isReaderConnected() {
    return this.isConnected && this.port && this.port.isOpen;
  }

  // จำลองการสแกน RFID (สำหรับทดสอบเมื่อไม่มี hardware)
  simulateScan(uid) {
    console.log(`🧪 Simulating RFID scan: ${uid}`);
    this.emit('rfid-scanned', uid);
  }
}

// สร้าง instance สำหรับใช้งานทั่วทั้ง app
let rfidReaderInstance = null;

function getRFIDReader(portPath, baudRate) {
  if (!rfidReaderInstance) {
    rfidReaderInstance = new RFIDReader(portPath, baudRate);
  }
  return rfidReaderInstance;
}

module.exports = { RFIDReader, getRFIDReader };
