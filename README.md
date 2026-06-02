# The Profile Odyssey - 3D Interactive Portfolio

Một bản đồ RPG 3D tương tác độc đáo để khám phá CV, kỹ năng, dự án và giáo dục của **Phạm Đoàn Tony Quyền**.

## 🚀 Cách Chạy Dự Án Trên Localhost

### Phương Pháp 1: Frontend Only (Không có chức năng email)

```bash
# Mở cmd/terminal tại thư mục doan-fe2
cd d:\doan-fe2

# Chạy server Python
python -m http.server 8000

# Mở trình duyệt và truy cập:
# http://localhost:8000
```

### Phương Pháp 2: Full Stack (Với chức năng email)

#### Bước 1: Cài đặt Dependencies

```bash
cd d:\doan-fe2
npm install
```

#### Bước 2: Cấu hình Gmail (App Password)

1. Truy cập: https://myaccount.google.com/security
2. Bật **Two-Step Verification** (nếu chưa)
3. Tạo **App Password**:
   - Chọn **App**: Mail
   - Chọn **Device**: Windows Computer
   - Copy mật khẩu được tạo (16 ký tự)
4. Mở file `.env` trong thư mục doan-fe2
5. Thay `your_app_password_here` bằng mật khẩu App vừa tạo:

```env
EMAIL_USER=tonyquyen2020bt@gmail.com
EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
EMAIL_RECIPIENT=tonyquyen2020bt@gmail.com
SERVER_PORT=3000
FRONTEND_URL=http://localhost:8000
```

#### Bước 3: Chạy Backend Server

```bash
# Terminal 1: Chạy Node.js backend server
cd d:\doan-fe2
npm start
# Server sẽ chạy tại: http://localhost:3000
```

#### Bước 4: Chạy Frontend

```bash
# Terminal 2: Chạy frontend
cd d:\doan-fe2
python -m http.server 8000
# Truy cập: http://localhost:8000
```

#### Bước 5: Test Gửi Email

1. Mở http://localhost:8000
2. Điều hướng đến **Trạm Bồ Câu** (Contact)
3. Điền đầy đủ thông tin và nhấn **GỬI LỜI NHẮN**
4. Email sẽ được gửi đến: **tonyquyen2020bt@gmail.com**

### Phương Pháp 3: Sử dụng Node.js + Live Server

```bash
# Cài đặt live-server (nếu chưa có)
npm install -g live-server

# Terminal 1: Chạy backend
npm start

# Terminal 2: Chạy frontend với live reload
cd d:\doan-fe2
live-server --port=8000 --host=localhost
```

## 📋 Danh Sách Cầu Hình

| Biến              | Mô Tả                 | Mặc Định                  |
| ----------------- | --------------------- | ------------------------- |
| `EMAIL_USER`      | Email Google gửi đi   | tonyquyen2020bt@gmail.com |
| `EMAIL_PASSWORD`  | App Password từ Gmail | (Cần cập nhật)            |
| `EMAIL_RECIPIENT` | Email nhận tin nhắn   | tonyquyen2020bt@gmail.com |
| `SERVER_PORT`     | Cổng Node.js server   | 3000                      |
| `FRONTEND_URL`    | URL frontend          | http://localhost:8000     |

## 📝 Thông Tin Dự Án

- **Tên**: The Profile Odyssey (3D Portfolio)
- **Công Nghệ**: Three.js, WebGL, GSAP, Node.js, Nodemailer
- **Tác Giả**: Phạm Đoàn Tony Quyền
- **GitHub**: https://github.com/tonyvipro
- **Email**: tonyquyen2020bt@gmail.com

## 🎮 Điều Khiển

- **W/A/S/D hoặc Mũi Tên**: Di chuyển thú cưng (hipopótam)
- **Click chuột**: Chuyển nhanh đến đảo
- **Chuột phải + Kéo**: Xoay camera

## 📁 Cấu Trúc Thư Mục

```
doan-fe2/
├── index.html          # Trang chính
├── style.css           # Stylesheet
├── server.js           # Backend server (Node.js)
├── package.json        # Cấu hình Node.js
├── .env               # Biến môi trường (Gmail config)
├── .htaccess          # Cấu hình Apache
├── README.md          # Tài liệu này
└── js/
    ├── app.js         # Ứng dụng chính
    ├── data.js        # Dữ liệu CV
    ├── pet3d.js       # Model hipopótam 3D
    └── world.js       # Thế giới 3D
```

## ✨ Tính Năng Chính

- ✅ 3D Interactive Portfolio với Three.js
- ✅ Thú cưng Hipopótam sống động
- ✅ **Gửi email liên hệ qua form**
- ✅ Responsive Design
- ✅ Animations mượt mà với GSAP
- ✅ Multiple Zones (Islands)
- ✅ Project Showcase

## 🔧 Lỗi Thường Gặp & Giải Pháp

### Lỗi: "Cannot POST /api/send-email"

**Nguyên nhân**: Server backend không chạy
**Giải pháp**: Chạy `npm start` ở terminal 1

### Lỗi: "Invalid credentials"

**Nguyên nhân**: App Password Gmail sai
**Giải pháp**:

1. Xóa mật khẩu cũ trên myaccount.google.com
2. Tạo App Password mới
3. Cập nhật `.env` file

### Lỗi: "CORS error"

**Nguyên nhân**: Frontend và backend trên cổng khác nhau
**Giải pháp**: Đảm bảo backend chạy tại http://localhost:3000

### Lỗi: "Cannot find module 'nodemailer'"

**Nguyên nhân**: Chưa cài dependencies
**Giải pháp**: Chạy `npm install`

## 📦 Requirements

- Node.js 14+ (để chạy backend)
- Python 3+ (để chạy frontend server)
- Trình duyệt hỗ trợ WebGL (Chrome, Firefox, Edge, Safari)
- Gmail account với App Password

## 🌍 Deploy (Optional)

Để deploy lên production:

1. **Frontend**: Deploy qua Vercel, Netlify, hoặc GitHub Pages
2. **Backend**: Deploy qua Heroku, Railway, hoặc server riêng
3. Cập nhật `.env` với production URLs
4. Thêm database (optional) để lưu lịch sử email

---

**Hãy khám phá profile của tôi thông qua thế giới 3D này!** 🌍 🦛
