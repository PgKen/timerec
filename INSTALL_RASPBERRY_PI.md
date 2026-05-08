# Raspberry Pi Installation Guide

คู่มือการติดตั้งระบบลงเวลาพนักงานด้วย RFID บน Raspberry Pi

## 🛠️ ข้อกำหนดฮาร์ดแวร์

### อุปกรณ์ที่ต้องใช้

1. **Raspberry Pi** (แนะนำ Model 3B+ หรือสูงกว่า)
2. **MicroSD Card** (16GB ขึ้นไป, Class 10)
3. **RDM6300 RFID Reader Module** (125KHz)
4. **RFID Cards/Tags** (125KHz)
5. **Jumper Wires** (Female-Female, 3 เส้น)
6. **Power Supply** (5V 2.5A สำหรับ Raspberry Pi)
7. **Monitor + Keyboard** (สำหรับติดตั้งครั้งแรก)

### Optional
- **Case สำหรับ Raspberry Pi**
- **USB Keyboard/Mouse**
- **Ethernet Cable** (ถ้าไม่ใช้ WiFi)

## 📋 ขั้นตอนการติดตั้ง

### Step 1: ติดตั้ง Raspberry Pi OS

#### 1.1 Download Raspberry Pi Imager

ดาวน์โหลดจาก: https://www.raspberrypi.org/software/

#### 1.2 เขียน OS ลง MicroSD Card

1. เปิด Raspberry Pi Imager
2. เลือก OS: **Raspberry Pi OS (32-bit)** หรือ **Lite** (ไม่มี Desktop)
3. เลือก SD Card
4. คลิก **Write**

#### 1.3 เปิดใช้งาน SSH (ถ้าต้องการ Remote)

สร้างไฟล์ว่างชื่อ `ssh` ใน boot partition:

```bash
# Windows (ใน boot drive)
type nul > ssh

# Mac/Linux
touch /Volumes/boot/ssh
```

#### 1.4 ตั้งค่า WiFi (Optional)

สร้างไฟล์ `wpa_supplicant.conf` ใน boot partition:

```
country=TH
ctrl_interface=DIR=/var/run/wpa_supplicant GROUP=netdev
update_config=1

network={
    ssid="Your_WiFi_Name"
    psk="Your_WiFi_Password"
    key_mgmt=WPA-PSK
}
```

#### 1.5 Boot Raspberry Pi

1. ใส่ MicroSD Card เข้า Raspberry Pi
2. เชื่อมต่อ Monitor, Keyboard
3. เสียบสาย Power

**Default Login:**
- Username: `pi`
- Password: `raspberry`

### Step 2: Update System

```bash
# Update package list
sudo apt update

# Upgrade packages
sudo apt upgrade -y

# Reboot
sudo reboot
```

### Step 3: ติดตั้ง Node.js

#### 3.1 ติดตั้ง Node.js 18.x

```bash
# Download และติดตั้ง Node.js setup script
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# ติดตั้ง Node.js
sudo apt install -y nodejs

# ตรวจสอบ version
node --version  # ควรได้ v18.x.x
npm --version   # ควรได้ v9.x.x
```

### Step 4: ติดตั้ง MySQL/MariaDB

```bash
# ติดตั้ง MariaDB Server
sudo apt install -y mariadb-server

# เริ่มต้น service
sudo systemctl start mariadb
sudo systemctl enable mariadb

# Secure installation
sudo mysql_secure_installation
```

**คำแนะนำ mysql_secure_installation:**
1. Enter (ไม่ต้องใส่ password เก่า)
2. Set root password: **Yes** → ใส่ password ใหม่
3. Remove anonymous users: **Yes**
4. Disallow root login remotely: **Yes**
5. Remove test database: **Yes**
6. Reload privilege tables: **Yes**

### Step 5: สร้าง Database

```bash
# เข้าสู่ MySQL
sudo mysql -u root -p

# สร้าง database และ user (ใน MySQL shell)
CREATE DATABASE time_attendance;
CREATE USER 'timeuser'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON time_attendance.* TO 'timeuser'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Step 6: Clone/Copy โปรเจกต์

#### Option 1: ใช้ Git

```bash
# ติดตั้ง git
sudo apt install -y git

# Clone project (ถ้ามี repository)
cd ~
git clone https://github.com/your-username/timerec.git
cd timerec
```

#### Option 2: Copy จาก USB/Network

```bash
# Copy จาก USB
sudo mount /dev/sda1 /mnt/usb
cp -r /mnt/usb/timerec ~/
cd ~/timerec
```

### Step 7: ติดตั้ง Backend

```bash
cd ~/timerec/backend

# Install dependencies
npm install

# Import database schema
mysql -u timeuser -p time_attendance < ../database.sql

# สร้างไฟล์ .env
nano .env
```

**ไฟล์ .env:**
```env
DB_HOST=localhost
DB_USER=timeuser
DB_PASSWORD=your_password
DB_NAME=time_attendance
DB_PORT=3306

PORT=6001
CORS_ORIGIN=http://localhost:6000

SERIAL_PORT=/dev/serial0
```

### Step 8: เปิดใช้งาน Serial Port

```bash
# เปิด raspi-config
sudo raspi-config
```

**ใน raspi-config:**
1. เลือก: **3 Interface Options**
2. เลือก: **I6 Serial Port**
3. "login shell over serial": **No**
4. "serial port hardware enabled": **Yes**
5. **Finish** → **Reboot**

**ตรวจสอบ Serial Port:**
```bash
# หลัง reboot
ls -l /dev/serial*

# ควรเห็น:
# /dev/serial0 -> ttyAMA0  หรือ
# /dev/serial0 -> ttyS0
```

**ตั้งค่า Permission:**
```bash
# เพิ่ม user pi เข้า dialout group
sudo usermod -a -G dialout pi

# หรือเปลี่ยน permission (ไม่แนะนำ)
sudo chmod 666 /dev/serial0
```

### Step 9: เชื่อมต่อ RDM6300 กับ Raspberry Pi

#### Pin Wiring

| RDM6300 Pin | Raspberry Pi Pin | Pin Number | Description |
|-------------|------------------|------------|-------------|
| VCC (Red)   | 5V Power         | Pin 2      | 5V Supply   |
| GND (Black) | Ground           | Pin 6      | Ground      |
| TX (Green)  | RXD (GPIO 15)    | Pin 10     | UART RX     |

**โครงสร้างการต่อ:**
```
RDM6300          Raspberry Pi
┌─────────┐      ┌──────────────┐
│   VCC   │ ────>│ Pin 2 (5V)   │
│   GND   │ ────>│ Pin 6 (GND)  │
│   TX    │ ────>│ Pin 10 (RXD) │
└─────────┘      └──────────────┘
```

**รูปภาพ Raspberry Pi GPIO Pinout:**
```
         3.3V  1 ┃ ┃ 2  5V       ← Connect VCC here
     GPIO  2  3 ┃ ┃ 4  5V
     GPIO  3  5 ┃ ┃ 6  GND       ← Connect GND here
     GPIO  4  7 ┃ ┃ 8  GPIO 14
          GND  9 ┃ ┃ 10 GPIO 15   ← Connect TX here
    GPIO 17 11 ┃ ┃ 12 GPIO 18
    ...
```

### Step 10: ทดสอบ RFID Reader

```bash
# ทดสอบอ่านข้อมูลจาก Serial Port
cat /dev/serial0

# วางบัตร RFID ใกล้เครื่องอ่าน ควรเห็น output (hex)
# ตัวอย่าง: 021234567890CF03
```

**ถ้าไม่เห็นข้อมูล:**
1. ตรวจสอบ wiring
2. ตรวจสอบว่า RDM6300 มีไฟ LED สว่างหรือไม่
3. ตรวจสอบ Serial Port configuration

### Step 11: ทดสอบ Backend

```bash
cd ~/timerec/backend
node server.js
```

**ตรวจสอบ output:**
```
✅ MySQL Database connected
🔌 RFID Reader connected to /dev/serial0
🚀 Server running on port 6001
```

**ทดสอบสแกนบัตร:**
- วางบัตร RFID ใกล้เครื่องอ่าน
- Terminal ควรแสดงข้อความ "RFID Scanned: ..."

### Step 12: ติดตั้ง Frontend (Optional)

หากต้องการรัน Frontend บน Raspberry Pi:

```bash
cd ~/timerec/frontend
npm install
npm run build

# Serve ด้วย serve (ติดตั้ง serve)
sudo npm install -g serve
serve -s build -l 6000
```

**หมายเหตุ:** Frontend ควรรันบนคอมพิวเตอร์หรือ Tablet แทน เพราะ Raspberry Pi อาจช้า

### Step 13: ติดตั้ง PM2 (Auto Start)

```bash
# ติดตั้ง PM2
sudo npm install -g pm2

# Start backend ด้วย PM2
cd ~/timerec/backend
pm2 start server.js --name timerec-backend

# บันทึก config
pm2 save

# ตั้งค่า auto-start on boot
pm2 startup
# Copy คำสั่งที่แสดงแล้วรันอีกครั้ง

# ตรวจสอบสถานะ
pm2 status
```

### Step 14: ติดตั้ง Nginx (Optional - สำหรับ Reverse Proxy)

```bash
# ติดตั้ง Nginx
sudo apt install -y nginx

# สร้าง config
sudo nano /etc/nginx/sites-available/timerec
```

**ไฟล์ config:**
```nginx
server {
    listen 80;
    server_name localhost;

    # Frontend (ถ้า build แล้ว)
    location / {
        root /home/pi/timerec/frontend/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:6001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket
    location /socket.io/ {
        proxy_pass http://localhost:6001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

**Enable config:**
```bash
sudo ln -s /etc/nginx/sites-available/timerec /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default  # ลบ default
sudo nginx -t  # ทดสอบ config
sudo systemctl restart nginx
```

## 🔍 Troubleshooting

### Serial Port ไม่ทำงาน

**ตรวจสอบ:**
```bash
# ดู kernel messages
dmesg | grep tty

# ตรวจสอบ serial configuration
sudo raspi-config nonint get_serial
# ควรได้: 0 1 (shell: disabled, hardware: enabled)
```

**แก้ไข:**
```bash
# Edit config.txt
sudo nano /boot/config.txt

# เพิ่มบรรทัด:
enable_uart=1
dtoverlay=disable-bt

# Reboot
sudo reboot
```

### Permission Denied on Serial Port

```bash
# เพิ่ม user เข้า dialout group
sudo usermod -a -G dialout pi

# Logout/Login หรือ Reboot
sudo reboot
```

### RFID อ่านข้อมูลไม่ได้

1. ตรวจสอบ wiring (VCC, GND, TX)
2. ตรวจสอบว่าบัตรเป็น 125KHz
3. ทดสอบด้วย `cat /dev/serial0` วางบัตรดู
4. ตรวจสอบ LED บน RDM6300 (ควรติดสีแดง)

## 📊 การ Monitor ระบบ

```bash
# ดูสถานะ PM2
pm2 status

# ดู logs
pm2 logs timerec-backend

# ดู CPU/Memory usage
pm2 monit

# ดู system resources
htop
```

## 🔐 Security

### เปลี่ยน Default Password

```bash
passwd
# ใส่ password ใหม่
```

### ตั้งค่า Firewall

```bash
sudo apt install -y ufw
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 6001  # Backend (ถ้าต้องการ)
sudo ufw enable
```

### Disable Default Services

```bash
# ปิด Bluetooth (ถ้าไม่ใช้)
sudo systemctl disable bluetooth
sudo systemctl stop bluetooth
```

## 🚀 Production Checklist

- [ ] เปลี่ยน Default Password (pi/raspberry)
- [ ] ตั้งค่า Static IP
- [ ] เปิดใช้งาน Firewall (ufw)
- [ ] ตั้งค่า Auto-start ด้วย PM2
- [ ] Backup Database schedule
- [ ] ติดตั้ง UPS (สำหรับไฟดับ)
- [ ] Monitor Logs (PM2 logs)
- [ ] ทดสอบ RFID Reader
- [ ] ทดสอบ Auto-start หลัง Reboot

## 📝 Maintenance

### Backup Database

```bash
# Backup
mysqldump -u timeuser -p time_attendance > backup_$(date +%Y%m%d).sql

# Restore
mysql -u timeuser -p time_attendance < backup_20240115.sql
```

### Update Project

```bash
cd ~/timerec
git pull  # ถ้าใช้ Git

# Restart Backend
pm2 restart timerec-backend
```

---

**หมายเหตุ**: สำหรับข้อมูลเพิ่มเติมดูที่ README.md หลัก
