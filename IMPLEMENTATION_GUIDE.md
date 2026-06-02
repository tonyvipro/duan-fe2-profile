# The Profile Odyssey - Implementation Guide

## 📋 Overview

This guide explains how to implement the database system, API endpoints, and 3D interactive features for your portfolio project.

---

## 🗄️ PART 1: DATABASE SETUP

### Step 1: Create Database

Execute the SQL script in your MySQL client:

```bash
# Using MySQL CLI:
mysql -u root -p < database/init-database.sql

# Or using phpMyAdmin:
# 1. Go to http://localhost/phpmyadmin
# 2. Create new database named 'doan-fe2'
# 3. Import file database/init-database.sql
```

### Step 2: Database Structure

#### **Table 1: messages** (Trạm Bồ Câu)

```sql
-- Stores contact form submissions
- id (Primary Key)
- name, email, content
- status: 0=Unread, 1=Read, 2=Replied
- created_at, updated_at
```

#### **Table 2: skills** (Xưởng Kỹ Năng)

```sql
-- Stores technical skills
- skill_name, category (Backend/Frontend/Mobile/DevOps/Testing)
- proficiency (0-100), years_of_experience
- display_order for sorting
```

#### **Table 3: projects** (Thung Lũng Dự Án)

```sql
-- Stores portfolio projects
- project_name, description, technology
- image_url, github_link, demo_link
- featured (for homepage display)
- display_order for sorting
```

#### **Table 4: education** (Tháp Học Giả)

```sql
-- Stores education/certificates
- title, organization, field_of_study
- start_date, end_date, gpa
- certificate_url
```

#### **Table 5: experience**

```sql
-- Stores work experience
- job_title, company_name, description
- start_date, end_date, is_current
- technologies used
```

#### **Table 6: contact_info**

```sql
-- Stores social media & contact links
- contact_type (email, github, linkedin, phone)
- contact_value (actual URL/email)
- display_order
```

---

## 🔌 PART 2: UPDATE SERVER.JS

### Add API Routes to server.js

Update your `server.js` file to include the API routes:

```javascript
// Add this after app.use(bodyParser) lines (around line 13):

const apiRoutes = require("./routes/api");

// Mount API routes
app.use("/api", apiRoutes(pool));

// Keep your existing /api/send-email route
```

### Complete Updated server.js Structure:

```javascript
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();
const PORT = process.env.SERVER_PORT || 3000;

// MySQL Pool configuration
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_DATABASE || "doan-fe2",
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ✅ ADD THIS: Mount API routes
const apiRoutes = require("./routes/api");
app.use("/api", apiRoutes(pool));

// Database connection test
pool
  .getConnection()
  .then((connection) => {
    connection.ping().then(() => {
      console.log("✅ MySQL Database connected successfully!");
      connection.release();
    });
  })
  .catch((error) => {
    console.log("❌ MySQL connection error:", error);
  });

// ... Rest of your existing code (Nodemailer, send-email route, etc.)
```

---

## 📡 PART 3: API ENDPOINTS REFERENCE

### Messages API

```javascript
// Get all messages (admin)
GET /api/messages?status=0&limit=20&offset=0

// Get single message
GET /api/messages/:id

// Update message status
PUT /api/messages/:id
// Body: { status: 1, notes: "Already replied" }

// Delete message
DELETE /api/messages/:id
```

### Skills API

```javascript
// Get all skills
GET / api / skills;

// Get skills by category
GET / api / skills / category / Backend;
GET / api / skills / category / Frontend;
```

### Projects API

```javascript
// Get all projects
GET /api/projects?limit=20&offset=0

// Get featured projects only
GET /api/projects?featured=true

// Get single project
GET /api/projects/:id
```

### Education & Experience API

```javascript
// Get education
GET / api / education;

// Get experience
GET / api / experience;

// Get contact info
GET / api / contact - info;
```

### Statistics API (for Admin Dashboard)

```javascript
// Dashboard stats
GET / api / stats / dashboard;
// Returns: { unread_messages, total_projects, total_skills, total_education }
```

---

## 🎬 PART 4: 3D INTERACTIVE FEATURES (Three.js)

### Import Camera Controller

Add this to your `app.js`:

```javascript
import {
  CameraController,
  makeClickable,
  createSpeechBubble,
  playJumpAnimation,
} from "./camera-controller.js";
```

### Setup Camera Controller

In your `initEngine()` method in `app.js`:

```javascript
initEngine() {
  // ... existing code ...

  // ✅ ADD THIS: Initialize camera controller
  this.cameraController = new CameraController(this.camera, this.renderer, this.scene);

  // Setup zone navigation buttons
  this.setupZoneButtons();

  // Setup clickable objects
  this.setupClickableObjects();

  // ... rest of code ...
}

setupZoneButtons() {
  const zones = [
    { name: "home", element: "btn-home" },
    { name: "workshop", element: "btn-workshop" },
    { name: "valley", element: "btn-valley" },
    { name: "tower", element: "btn-tower" },
    { name: "pigeon", element: "btn-pigeon" },
  ];

  zones.forEach((zone) => {
    const btn = document.getElementById(zone.element);
    if (btn) {
      btn.addEventListener("click", () => {
        this.cameraController.animateToZone(zone.name, (zoneName) => {
          console.log(`Arrived at: ${zoneName}`);
          // Update UI here if needed
        });
      });
    }
  });
}

setupClickableObjects() {
  // Make pet clickable
  if (this.pet.mesh) {
    this.cameraController.registerClickableObject(
      this.pet.mesh,
      (intersection) => {
        // Pet jumped and shows speech bubble
        playJumpAnimation(this.pet.mesh, 2, 600);
        createSpeechBubble("Xin chào! 👋", this.pet.mesh.position, this.scene, 2000);
      },
      "pet"
    );
  }

  // Make mailbox (red box) clickable
  const mailbox = this.world.getObjectByName("mailbox"); // Adjust to your scene structure
  if (mailbox) {
    this.cameraController.registerClickableObject(
      mailbox,
      (intersection) => {
        // Open pigeon station form
        const formElement = document.getElementById("pigeon-form");
        if (formElement) {
          formElement.style.display = "block";
          this.cameraController.animateToZone("pigeon");
        }
      },
      "mailbox"
    );
  }
}
```

### Example: Update Navigation Buttons in HTML

Update your `index.html` navigation buttons:

```html
<nav class="zone-navigation">
  <button id="btn-home" class="zone-btn">🏠 Đảo Khởi Hành</button>
  <button id="btn-workshop" class="zone-btn">🔧 Xưởng Kỹ Năng</button>
  <button id="btn-valley" class="zone-btn">🏔️ Thung Lũng Dự Án</button>
  <button id="btn-tower" class="zone-btn">🏛️ Tháp Học Giả</button>
  <button id="btn-pigeon" class="zone-btn">📮 Trạm Bồ Câu</button>
</nav>
```

### Add Pet Patrol (Optional)

Make the pet walk in a circle:

```javascript
// In app.js, in your animation loop:
animate() {
  requestAnimationFrame(() => this.animate());

  // Pet patrol movement
  this.pet.update(this.clock.getDelta());

  // Optional: Patrol movement
  const time = performance.now() * 0.001;
  const radius = 3;
  this.pet.mesh.position.x = Math.cos(time * 0.5) * radius;
  this.pet.mesh.position.z = Math.sin(time * 0.5) * radius;

  this.renderer.render(this.scene, this.camera);
}
```

---

## 🛠️ PART 5: ADMIN PANEL SETUP (Optional but Recommended)

### Create Admin Login Page

Create `admin/index.html`:

```html
<!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <title>Admin - The Profile Odyssey</title>
    <link rel="stylesheet" href="../style.css" />
    <style>
      .login-container {
        max-width: 400px;
        margin: 100px auto;
        padding: 40px;
        background: rgba(15, 23, 42, 0.9);
        border-radius: 10px;
        border: 1px solid #10b981;
      }
      .form-group {
        margin-bottom: 20px;
      }
      .form-group label {
        display: block;
        margin-bottom: 8px;
        color: #10b981;
      }
      .form-group input {
        width: 100%;
        padding: 10px;
        border: 1px solid #10b981;
        border-radius: 5px;
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
      }
      .login-btn {
        width: 100%;
        padding: 12px;
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        border: none;
        border-radius: 5px;
        color: white;
        cursor: pointer;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div class="login-container">
      <h1>🔐 Admin Login</h1>
      <form id="loginForm">
        <div class="form-group">
          <label>Username</label>
          <input type="text" id="username" required />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="password" required />
        </div>
        <button type="submit" class="login-btn">Đăng Nhập</button>
      </form>
    </div>

    <script>
      document
        .getElementById("loginForm")
        .addEventListener("submit", async (e) => {
          e.preventDefault();
          // Add authentication logic here
          // For now: simple redirect
          localStorage.setItem("adminLogged", "true");
          window.location.href = "dashboard.html";
        });
    </script>
  </body>
</html>
```

### Create Admin Dashboard

Create `admin/dashboard.html`:

```html
<!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <title>Admin Dashboard</title>
    <link rel="stylesheet" href="../style.css" />
    <style>
      .admin-container {
        display: grid;
        grid-template-columns: 250px 1fr;
        min-height: 100vh;
      }
      .sidebar {
        background: rgba(15, 23, 42, 0.95);
        border-right: 1px solid #10b981;
        padding: 20px;
      }
      .sidebar-item {
        padding: 12px;
        margin-bottom: 10px;
        cursor: pointer;
        border-radius: 5px;
        color: #10b981;
        transition: all 0.3s;
      }
      .sidebar-item:hover {
        background: rgba(16, 185, 129, 0.2);
      }
      .main-content {
        padding: 30px;
        overflow-y: auto;
      }
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
        margin-bottom: 30px;
      }
      .stat-card {
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid #10b981;
        padding: 20px;
        border-radius: 10px;
        text-align: center;
      }
      .stat-number {
        font-size: 32px;
        font-weight: bold;
        color: #10b981;
      }
      .stat-label {
        color: #888;
        margin-top: 10px;
      }
    </style>
  </head>
  <body>
    <div class="admin-container">
      <div class="sidebar">
        <h2>⚙️ Admin</h2>
        <div class="sidebar-item" onclick="loadSection('messages')">
          📬 Messages
        </div>
        <div class="sidebar-item" onclick="loadSection('skills')">
          🔧 Skills
        </div>
        <div class="sidebar-item" onclick="loadSection('projects')">
          📊 Projects
        </div>
        <div class="sidebar-item" onclick="loadSection('education')">
          🎓 Education
        </div>
        <div class="sidebar-item" onclick="loadSection('logout')">
          🚪 Logout
        </div>
      </div>

      <div class="main-content">
        <h1>📊 Dashboard</h1>

        <div class="stats-grid" id="statsGrid"></div>

        <div id="content"></div>
      </div>
    </div>

    <script>
      async function loadStats() {
        try {
          const response = await fetch(
            "http://localhost:3000/api/stats/dashboard",
          );
          const data = await response.json();

          if (data.success) {
            const statsGrid = document.getElementById("statsGrid");
            statsGrid.innerHTML = `
            <div class="stat-card">
              <div class="stat-number">${data.stats.unread_messages}</div>
              <div class="stat-label">Unread Messages</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">${data.stats.total_projects}</div>
              <div class="stat-label">Projects</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">${data.stats.total_skills}</div>
              <div class="stat-label">Skills</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">${data.stats.total_education}</div>
              <div class="stat-label">Education</div>
            </div>
          `;
          }
        } catch (error) {
          console.error("Error loading stats:", error);
        }
      }

      function loadSection(section) {
        if (section === "logout") {
          localStorage.removeItem("adminLogged");
          window.location.href = "index.html";
        }
        // Add more section handlers here
      }

      // Load stats on page load
      document.addEventListener("DOMContentLoaded", loadStats);
    </script>
  </body>
</html>
```

---

## 🎯 QUICK START CHECKLIST

- [ ] Create database using SQL script: `database/init-database.sql`
- [ ] Install npm dependencies: `npm install mysql2`
- [ ] Update `.env` file with database credentials
- [ ] Add API routes to `server.js`
- [ ] Create `routes/api.js` file
- [ ] Create `js/camera-controller.js` file
- [ ] Update `js/app.js` with CameraController
- [ ] Add navigation buttons to `index.html`
- [ ] Test API endpoints in browser/Postman
- [ ] (Optional) Create admin panel in `admin/` folder

---

## 🧪 TESTING ENDPOINTS

Use Postman or curl to test:

```bash
# Test database connection
curl http://localhost:3000/api/db-health

# Get all skills
curl http://localhost:3000/api/skills

# Get all projects
curl http://localhost:3000/api/projects

# Get messages (admin)
curl http://localhost:3000/api/messages

# Get statistics
curl http://localhost:3000/api/stats/dashboard
```

---

## 📝 NOTES

1. **Security**: Add authentication middleware before allowing access to delete/update operations
2. **Password**: The admin user password should be hashed using bcrypt in production
3. **CORS**: Already configured in server.js
4. **File Uploads**: Consider using multer for image uploads (projects, skills icons)
5. **Caching**: Consider adding Redis for caching frequently requested data

---

## 🚀 NEXT STEPS

1. Implement authentication/JWT tokens
2. Add file upload functionality for images
3. Create more detailed admin dashboard
4. Add pagination to all list endpoints
5. Implement search functionality
6. Add data validation and error handling
7. Optimize 3D model loading
8. Add database backups

---

Good luck with your portfolio! 🎉
