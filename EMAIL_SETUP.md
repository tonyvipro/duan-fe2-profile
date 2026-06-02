# 📧 Hướng Dẫn Cấu Hình Email - The Profile Odyssey

## 🎯 Mục Tiêu

Gửi email từ form liên hệ tới: **tonyquyen2020bt@gmail.com**

## 📋 Yêu Cầu

- Node.js 14+ ([Download](https://nodejs.org/))
- Gmail account
- Terminal/CMD
- Trình soạn thảo văn bản

---

## 🔧 Bước 1: Cài Đặt Dependencies

```bash
cd d:\doan-fe2
npm install
```

Các package sẽ được cài đặt:

- `express` - Web framework
- `nodemailer` - Gửi email
- `cors` - Cross-origin requests
- `body-parser` - Parse JSON
- `dotenv` - Quản lý biến môi trường

---

## 🔐 Bước 2: Tạo Google App Password

### 2.1 Bật Two-Factor Authentication

1. Truy cập: https://myaccount.google.com/security
2. Nhấn vào **"2-Step Verification"** ở bên trái
3. Chọn **"Get Started"** (nếu chưa bật)
4. Làm theo hướng dẫn (nhập OTP từ điện thoại)

### 2.2 Tạo App Password

1. Quay lại: https://myaccount.google.com/security
2. Cuộn xuống, tìm **"App passwords"** (chỉ xuất hiện nếu đã bật 2FA)
3. Chọn:
   - **App**: Mail
   - **Device**: Windows Computer
4. Gmail sẽ hiển thị 1 mật khẩu 16 ký tự (ví dụ: `abcd efgh ijkl mnop`)
5. **Copy mật khẩu này**

### 2.3 Lưu Mật Khẩu vào `.env`

**Windows:**

```bash
# Mở file .env bằng Notepad
notepad d:\doan-fe2\.env
```

**macOS/Linux:**

```bash
nano d:\doan-fe2\.env
```

**Nội dung file `.env`:**

```env
# Email Configuration
EMAIL_USER=tonyquyen2020bt@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
EMAIL_RECIPIENT=tonyquyen2020bt@gmail.com

# Server Configuration
SERVER_PORT=3000
FRONTEND_URL=http://localhost:8000
```

**Lưu ý:**

- ⚠️ **KHÔNG** đăng `.env` lên GitHub
- Mật khẩu App Password khác với mật khẩu Gmail thường
- Mỗi lần tạo App Password mới phải cập nhật lại `.env`

---

## 🚀 Bước 3: Chạy Backend Server

### Terminal 1 (Backend)

```bash
cd d:\doan-fe2
npm start
```

**Output mong đợi:**

```
✅ Email server ready. Messages can be sent.

🚀 Server đang chạy trên: http://localhost:3000
📧 Email sẽ được gửi tới: tonyquyen2020bt@gmail.com
⚠️  Đảm bảo frontend đang chạy trên: http://localhost:8000
```

---

## 🌐 Bước 4: Chạy Frontend

### Terminal 2 (Frontend)

```bash
cd d:\doan-fe2
python -m http.server 8000
```

**Output mong đợi:**

```
Serving HTTP on 127.0.0.1 port 8000...
```

---

## ✅ Bước 5: Test Gửi Email

1. Mở trình duyệt: http://localhost:8000
2. Đợi trang load xong
3. Nhấn vào **"Trạm Bồ Câu"** (Contact) ở navigation bar
4. Điền thông tin:
   - **Tên**: Tên của bạn
   - **Email**: Email của bạn
   - **Lời nhắn**: Viết gì đó
5. Nhấn **"GỬI LỜI NHẮN"**

**Kết quả mong đợi:**

- Thấy thông báo: ✅ "Tin nhắn của bạn đã được gửi thành công!"
- Nhận 2 email:
  1. **Từ admin** (tonyquyen2020bt@gmail.com) → Nhận tin nhắn từ form
  2. **Confirmation email** → Xác nhận gửi thành công

---

## 🐛 Xử Lý Lỗi

### Lỗi 1: "Error sending email: Invalid login"

**Nguyên nhân:** App Password sai hoặc chưa bật 2FA
**Cách sửa:**

1. Kiểm tra lại `.env` có App Password đúng không
2. Nếu quên, xóa mật khẩu cũ tại myaccount.google.com/security
3. Tạo App Password mới

### Lỗi 2: "Cannot find module 'nodemailer'"

**Nguyên nhân:** Chưa cài npm packages
**Cách sửa:**

```bash
npm install
```

### Lỗi 3: "connect ECONNREFUSED 127.0.0.1:3000"

**Nguyên nhân:** Backend server chưa chạy
**Cách sửa:**

1. Mở Terminal 1
2. Chạy: `npm start`
3. Đợi thấy "Server đang chạy"

### Lỗi 4: "CORS error in browser"

**Nguyên nhân:** Frontend và backend domains không match
**Cách sửa:**

1. Backend chạy trên: http://localhost:3000 ✅
2. Frontend chạy trên: http://localhost:8000 ✅
3. Kiểm tra `.env` có FRONTEND_URL=http://localhost:8000

### Lỗi 5: "Two-Step Verification is not enabled"

**Nguyên nhân:** Chưa bật 2FA trên Gmail
**Cách sửa:**

1. Truy cập https://myaccount.google.com/security
2. Bật "2-Step Verification"
3. Xác nhận OTP từ điện thoại
4. Sau đó tạo App Password

---

## 📊 Luồng Hoạt Động

```
[Browser]
   ↓ (User điền form + submit)
[app.js - POST /api/send-email]
   ↓
[server.js - Nodemailer]
   ↓
[Gmail SMTP]
   ↓
[tonyquyen2020bt@gmail.com] ✅
   ↓
[User email] ✅ (Confirmation)
```

---

## 📨 Định Dạng Email Nhận

**Subject:** 📬 Tin nhắn từ [Tên người dùng] qua Portfolio

**Body:**

```
Thông tin người gửi:
👤 Tên: [Tên]
📧 Email: [Email]

💬 Lời Nhắn:
[Nội dung tin nhắn]
```

---

## 🎉 Hoàn Tất!

Nếu thấy email xuất hiện trong inbox, quá trình setup thành công! 🚀

---

## ⚡ Lời Khuyên

1. **Bảo mật**: Không bao giờ commit `.env` lên GitHub
2. **Production**: Sử dụng biến môi trường từ hosting (Heroku, Vercel, etc.)
3. **Rate Limiting**: Thêm `express-rate-limit` để chống spam
4. **Validation**: Kiểm tra email format trước gửi

---

**Cần giúp? Kiểm tra logs ở Terminal để debug!**
