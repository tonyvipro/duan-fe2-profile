const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();
const PORT = process.env.SERVER_PORT || 3000;

// Configure MySQL Pool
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

// Test MySQL connection
pool
  .getConnection()
  .then((connection) => {
    connection
      .ping()
      .then(() => {
        console.log("✅ MySQL Database connected successfully!");
        console.log(`📊 Database: ${process.env.DB_DATABASE}`);
        connection.release();
      })
      .catch((error) => {
        console.log("❌ MySQL connection error:", error);
      });
  })
  .catch((error) => {
    console.log("❌ MySQL pool error:", error);
  });

// Configure Nodemailer
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Test email configuration
transporter.verify((error, success) => {
  if (error) {
    console.log("❌ Email configuration error:", error);
  } else {
    console.log("✅ Email server ready. Messages can be sent.");
  }
});

// Route: Send Contact Form Email
app.post("/api/send-email", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validate input
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        error: "Vui lòng điền đầy đủ tất cả thông tin (Tên, Email, Lời nhắn).",
      });
    }

    // Email to recipient (Tony's email)
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_RECIPIENT,
      subject: `📬 Tin nhắn từ ${name} qua Portfolio`,
      html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px; border-radius: 10px;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center;">
                        <h1 style="margin: 0;">📬 Tin Nhắn Mới Từ Portfolio</h1>
                    </div>
                    
                    <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                        <h2 style="color: #333;">Thông tin người gửi:</h2>
                        
                        <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                            <p style="margin: 10px 0;"><strong>👤 Tên:</strong> ${name}</p>
                            <p style="margin: 10px 0;"><strong>📧 Email:</strong> <a href="mailto:${email}">${email}</a></p>
                        </div>

                        <h3 style="color: #333;">💬 Lời Nhắn:</h3>
                        <div style="background: #fffacd; padding: 15px; border-left: 4px solid #ffc107; border-radius: 5px; line-height: 1.6;">
                            <p style="margin: 0;">${message.replace(/\n/g, "<br>")}</p>
                        </div>

                        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                        
                        <p style="color: #666; font-size: 12px; margin-bottom: 0;">
                            ✉️ Hãy trả lời trực tiếp tại email: ${email}
                        </p>
                    </div>
                </div>
            `,
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Send confirmation email to user
    const confirmationMail = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "✅ Chúng tôi đã nhận được tin nhắn của bạn",
      html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px; border-radius: 10px;">
                    <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center;">
                        <h1 style="margin: 0;">✅ Cảm ơn bạn đã liên hệ!</h1>
                    </div>
                    
                    <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                        <p style="font-size: 16px; color: #333;">Xin chào <strong>${name}</strong>,</p>
                        
                        <p style="color: #666; line-height: 1.6;">
                            Cảm ơn bạn đã gửi lời nhắn cho tôi qua The Profile Odyssey! 
                            Tôi đã nhận được tin của bạn và sẽ phản hồi sớm nhất có thể.
                        </p>

                        <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <p style="margin: 5px 0;"><strong>📧 Email của bạn:</strong> ${email}</p>
                        </div>

                        <p style="color: #666; line-height: 1.6;">
                            Nếu bạn không nhận được phản hồi trong vòng 24 giờ, 
                            hãy kiểm tra thư mục Spam hoặc thử liên hệ trực tiếp.
                        </p>

                        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                        
                        <p style="color: #666; font-size: 12px; margin-bottom: 0;">
                            Đây là email tự động. Vui lòng không trả lời email này.
                        </p>
                    </div>
                </div>
            `,
    };

    await transporter.sendMail(confirmationMail);

    // Success response
    return res.status(200).json({
      success: true,
      message: "✅ Tin nhắn của bạn đã được gửi thành công!",
    });
  } catch (error) {
    console.error("Error sending email:", error);
    return res.status(500).json({
      success: false,
      error: "Lỗi khi gửi email: " + error.message,
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "Server đang chạy ✅" });
});

// Database health check endpoint
app.get("/api/db-health", async (req, res) => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    return res.status(200).json({
      success: true,
      message: "✅ Kết nối database thành công!",
      database: process.env.DB_DATABASE,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "❌ Lỗi kết nối database: " + error.message,
    });
  }
});

// Get all tables from database
app.get("/api/tables", async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?",
      [process.env.DB_DATABASE],
    );
    connection.release();
    return res.status(200).json({
      success: true,
      tables: rows.map((row) => row.TABLE_NAME),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Lỗi khi lấy danh sách bảng: " + error.message,
    });
  }
});

// Generic query endpoint (GET data from table)
app.get("/api/data/:table", async (req, res) => {
  try {
    const { table } = req.params;
    const { limit = 10, offset = 0 } = req.query;

    // Simple table name validation (prevent SQL injection)
    if (!/^[a-zA-Z0-9_]+$/.test(table)) {
      return res.status(400).json({
        success: false,
        error: "Tên bảng không hợp lệ",
      });
    }

    const connection = await pool.getConnection();
    const [rows] = await connection.query(`SELECT * FROM ?? LIMIT ? OFFSET ?`, [
      table,
      parseInt(limit),
      parseInt(offset),
    ]);
    const [countResult] = await connection.query(
      `SELECT COUNT(*) as count FROM ??`,
      [table],
    );
    connection.release();

    return res.status(200).json({
      success: true,
      data: rows,
      total: countResult[0].count,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Lỗi khi lấy dữ liệu: " + error.message,
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server đang chạy trên: http://localhost:${PORT}`);
  console.log(`📧 Email sẽ được gửi tới: ${process.env.EMAIL_RECIPIENT}`);
  console.log(
    `⚠️  Đảm bảo frontend đang chạy trên: ${process.env.FRONTEND_URL}`,
  );
  console.log(`\n💾 Thông tin Database:`);
  console.log(`   Host: ${process.env.DB_HOST}`);
  console.log(`   Database: ${process.env.DB_DATABASE}`);
  console.log(`   Port: ${process.env.DB_PORT}\n`);
  console.log(`📍 API Endpoints:`);
  console.log(`   GET http://localhost:${PORT}/api/health - Kiểm tra server`);
  console.log(
    `   GET http://localhost:${PORT}/api/db-health - Kiểm tra database`,
  );
  console.log(`   GET http://localhost:${PORT}/api/tables - Danh sách bảng`);
  console.log(
    `   GET http://localhost:${PORT}/api/data/:table - Lấy dữ liệu từ bảng\n`,
  );
});
