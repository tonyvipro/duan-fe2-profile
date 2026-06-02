## ❓ FAQ & Troubleshooting Guide

### 🎯 General Questions

**Q1: Tôi nên bắt đầu từ đâu?**
A: Thực hiện theo **COMPLETE_SETUP_GUIDE.md** - 5 bước nhanh:

1. Create database (`database/init-database.sql`)
2. Update `.env`
3. Install `npm install mysql2`
4. Update `server.js` với API routes
5. Update `js/app.js` với CameraController

---

**Q2: Các file nào bắt buộc phải có?**
A: ✅ **Bắt buộc:**

- `database/init-database.sql` - Database schema
- `routes/api.js` - API endpoints
- `js/camera-controller.js` - 3D interactions
- Updated `server.js` (add API routes)
- Updated `js/app.js` (add CameraController)

📝 **Tuỳ chọn:**

- `admin/index.html` - Admin login
- `admin/dashboard.html` - Admin panel

---

**Q3: Tôi có thể không dùng database không?**
A: Có thể, nhưng không nên vì:

- Không thể quản lý dữ liệu động
- Phải hardcode mọi thông tin
- Tệp không thể mở rộng sau này

Recommend dùng database để chuyên nghiệp hơn.

---

### 🗄️ Database Questions

**Q4: Database không kết nối?**
A: Kiểm tra:

```bash
# 1. MySQL running?
mysql -u root -p -e "SELECT VERSION();"

# 2. Database tồn tại?
mysql -u root -p -e "SHOW DATABASES;"

# 3. Credentials in .env?
cat .env | grep DB_
```

---

**Q5: Làm sao để backup database?**
A:

```bash
# Export to file
mysqldump -u root -p doan-fe2 > backup_20240602.sql

# Restore from file
mysql -u root -p doan-fe2 < backup_20240602.sql
```

---

**Q6: Tôi có thể thêm cột mới vào table không?**
A: Có, dùng ALTER TABLE:

```sql
ALTER TABLE skills ADD COLUMN icon_emoji VARCHAR(10);
UPDATE skills SET icon_emoji = '🔧';
```

---

**Q7: Làm sao để xóa tất cả dữ liệu mẫu?**
A:

```sql
TRUNCATE TABLE messages;
TRUNCATE TABLE skills;
TRUNCATE TABLE projects;
TRUNCATE TABLE education;
```

---

### 🔌 API Questions

**Q8: API endpoints không hoạt động?**
A: Kiểm tra:

```bash
# 1. Server chạy?
curl http://localhost:3000/api/health

# 2. Database kết nối?
curl http://localhost:3000/api/db-health

# 3. Có dữ liệu?
curl http://localhost:3000/api/skills
```

---

**Q9: CORS error khi fetch API?**
A: CORS đã được setup trong `server.js`:

```javascript
app.use(cors());
```

Nếu vẫn lỗi, thêm:

```javascript
app.use(
  cors({
    origin: "http://localhost:8000",
    credentials: true,
  }),
);
```

---

**Q10: Làm sao để POST dữ liệu lên API?**
A:

```javascript
const response = await fetch("/api/messages", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "Tony",
    email: "tony@example.com",
    message: "Hello",
  }),
});
```

---

### 🎬 3D Interaction Questions

**Q11: Camera animation không smooth?**
A: Kiểm tra:

- Browser support for requestAnimationFrame
- No JavaScript errors in console
- Camera positions defined correctly

---

**Q12: Clickable objects không hoạt động?**
A: Kiểm tra:

```javascript
// 1. Objects registered?
console.log(cameraController.clickableObjects);

// 2. Raycaster working?
console.log("Mouse:", this.mouse);

// 3. Scene contains objects?
console.log("Scene children:", this.scene.children);
```

---

**Q13: Pet animation giật giật?**
A: Adjust patrol speed:

```javascript
// Slower: reduce 0.0005
const time = performance.now() * 0.0002;

// Faster: increase 0.0005
const time = performance.now() * 0.0008;
```

---

**Q14: Speech bubble mở rộng quá nhanh?**
A: Thay đổi duration:

```javascript
createSpeechBubble(text, position, scene, 5000); // 5 seconds instead of 3
```

---

### 📡 Server Questions

**Q15: Server crashes khi start?**
A: Kiểm tra:

```bash
# 1. Node modules installed?
npm install

# 2. .env file exists?
ls -la | grep .env

# 3. MySQL running?
# Windows:
sc query MySQL80
```

---

**Q16: "Cannot find module" error?**
A:

```bash
# Reinstall packages
rm -rf node_modules package-lock.json
npm install
```

---

**Q17: Port 3000 already in use?**
A:

```bash
# Windows: Find process using port 3000
netstat -ano | findstr :3000

# Kill it
taskkill /PID <PID> /F

# Or use different port in .env
SERVER_PORT=3001
```

---

### 📁 File Organization Questions

**Q18: Tôi nên đặt file ở đâu?**
A:

```
doan-fe2/
├── database/          # SQL files
├── routes/            # API endpoints
├── js/                # Frontend JavaScript
├── admin/             # Admin panel (optional)
├── server.js          # Main server
├── .env               # Configuration
└── index.html         # Frontend
```

---

**Q19: File nào không nên commit vào git?**
A: Thêm vào `.gitignore`:

```
node_modules/
.env
.DS_Store
*.log
admin/
```

---

### 🔐 Security Questions

**Q20: Làm sao để bảo vệ admin login?**
A: Add JWT authentication:

```javascript
const jwt = require("jsonwebtoken");

app.post("/api/login", (req, res) => {
  const token = jwt.sign({ user: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });
  res.json({ token });
});
```

---

**Q21: Làm sao hash password?**
A:

```bash
npm install bcryptjs
```

```javascript
const bcrypt = require("bcryptjs");

// Hash password
const hashed = await bcrypt.hash("password123", 10);

// Compare password
const isValid = await bcrypt.compare("password123", hashed);
```

---

**Q22: Làm sao prevent SQL injection?**
A: Dùng parameterized queries (already done in `routes/api.js`):

```javascript
// ✅ SAFE - Parameterized
const [rows] = await connection.query(
  "SELECT * FROM skills WHERE category = ?",
  [category],
);

// ❌ DANGEROUS - String concatenation
const rows = await connection.query(
  `SELECT * FROM skills WHERE category = '${category}'`,
);
```

---

### 🚀 Performance Questions

**Q23: Website tải chậm?**
A: Optimize:

1. **Database**: Add indexes (done)
2. **API**: Add pagination
3. **Frontend**: Lazy load 3D model
4. **Images**: Compress images
5. **Caching**: Add Redis

---

**Q24: API slow với dữ liệu lớn?**
A: Add pagination:

```javascript
GET /api/projects?limit=20&offset=0
GET /api/projects?limit=20&offset=20
```

---

**Q25: 3D model load quá lâu?**
A: Compress model:

```bash
# If using .gltf
gzip -9 model.gltf

# Or convert to .glb (binary, smaller)
# Use Blender or online tools
```

---

### 🐛 Debugging Tips

**Q26: Console không show messages?**
A: Mở browser DevTools:

- Chrome/Firefox: F12
- Right-click > Inspect
- Chọn tab "Console"

---

**Q27: Làm sao debug API?**
A: Dùng Postman:

1. Download Postman
2. Create request: GET http://localhost:3000/api/skills
3. Send
4. Check response

---

**Q28: Làm sao trace 3D object clicks?**
A:

```javascript
// Add logging in camera-controller.js
onMouseClick(event) {
  console.log('Mouse position:', this.mouse);
  console.log('Intersected objects:', intersects);
}
```

---

### 🆘 Last Resort Troubleshooting

**Q29: Nothing works, reset thử?**
A:

```bash
# 1. Stop server
# 2. Delete node_modules
rm -rf node_modules

# 3. Reinstall
npm install

# 4. Check .env
cat .env

# 5. Recreate database
mysql -u root -p < database/init-database.sql

# 6. Start server
npm start
```

---

**Q30: Vẫn lỗi, làm sao?**
A: Collect info:

1. Full error message
2. Console logs
3. Network tab (DevTools)
4. .env content
5. Node version: `node -v`
6. MySQL version: `mysql -V`

Post trên Stack Overflow với:

- Error message
- Code snippet (not full files)
- Steps to reproduce

---

## 🎯 Quick Reference Commands

```bash
# MySQL
mysql -u root -p
SHOW DATABASES;
USE doan-fe2;
SHOW TABLES;

# Node.js
npm install <package>
npm start
npm stop

# Git
git init
git add .
git commit -m "message"
git push

# Terminal Navigation
cd /path/to/doan-fe2
pwd          # Show current directory
ls           # List files
mkdir folder # Create folder
rm file      # Delete file
```

---

## 📞 Getting Help

1. **Check IMPLEMENTATION_GUIDE.md** - Most answers there
2. **Check COMPLETE_SETUP_GUIDE.md** - Step-by-step guide
3. **Check this FAQ** - Common problems
4. **Browser DevTools** - Check console errors
5. **MySQL client** - Test database connection
6. **Test APIs** - Use Postman

---

Good luck! You've got this! 🚀
