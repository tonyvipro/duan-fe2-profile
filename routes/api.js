// ==========================================
// DOAN-FE2: API ROUTES FOR DATABASE
// ==========================================
// This file contains all CRUD API endpoints
// Import this in server.js and use: app.use('/api', require('./routes/api'))

const express = require("express");
const router = express.Router();

// Middleware để validate kết nối pool
const getPool = (pool) => pool;

module.exports = (pool) => {
  // ==========================================
  // MESSAGES (Trạm Bồ Câu) - ENDPOINTS
  // ==========================================

  // GET: Lấy tất cả lời nhắn (cho admin)
  router.get("/messages", async (req, res) => {
    try {
      const { status, limit = 20, offset = 0 } = req.query;
      const connection = await pool.getConnection();

      let query = "SELECT * FROM messages";
      const params = [];

      if (status !== undefined) {
        query += " WHERE status = ?";
        params.push(parseInt(status));
      }

      query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
      params.push(parseInt(limit), parseInt(offset));

      const [messages] = await connection.query(query, params);
      const [countResult] = await connection.query(
        status !== undefined
          ? "SELECT COUNT(*) as count FROM messages WHERE status = ?"
          : "SELECT COUNT(*) as count FROM messages",
        status !== undefined ? [parseInt(status)] : [],
      );

      connection.release();

      return res.status(200).json({
        success: true,
        data: messages,
        total: countResult[0].count,
        limit: parseInt(limit),
        offset: parseInt(offset),
      });
    } catch (error) {
      console.error("Error fetching messages:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // GET: Lấy lời nhắn theo ID
  router.get("/messages/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const connection = await pool.getConnection();

      const [messages] = await connection.query(
        "SELECT * FROM messages WHERE id = ?",
        [parseInt(id)],
      );
      connection.release();

      if (messages.length === 0) {
        return res
          .status(404)
          .json({ success: false, error: "Message not found" });
      }

      return res.status(200).json({ success: true, data: messages[0] });
    } catch (error) {
      console.error("Error fetching message:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // PUT: Cập nhật trạng thái lời nhắn
  router.put("/messages/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      const connection = await pool.getConnection();

      const updateQuery =
        status !== undefined && notes !== undefined
          ? "UPDATE messages SET status = ?, notes = ? WHERE id = ?"
          : status !== undefined
            ? "UPDATE messages SET status = ? WHERE id = ?"
            : "UPDATE messages SET notes = ? WHERE id = ?";

      const updateParams =
        status !== undefined && notes !== undefined
          ? [parseInt(status), notes, parseInt(id)]
          : status !== undefined
            ? [parseInt(status), parseInt(id)]
            : [notes, parseInt(id)];

      await connection.query(updateQuery, updateParams);
      connection.release();

      return res.status(200).json({
        success: true,
        message: "Message updated successfully",
      });
    } catch (error) {
      console.error("Error updating message:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // DELETE: Xóa lời nhắn
  router.delete("/messages/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const connection = await pool.getConnection();

      await connection.query("DELETE FROM messages WHERE id = ?", [
        parseInt(id),
      ]);
      connection.release();

      return res.status(200).json({
        success: true,
        message: "Message deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting message:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // SKILLS (Xưởng Kỹ Năng) - ENDPOINTS
  // ==========================================

  // GET: Lấy tất cả kỹ năng
  router.get("/skills", async (req, res) => {
    try {
      const { category, limit = 50, offset = 0 } = req.query;
      const connection = await pool.getConnection();

      let query = "SELECT * FROM skills WHERE is_active = TRUE";
      const params = [];

      if (category) {
        query += " AND category = ?";
        params.push(category);
      }

      query += " ORDER BY display_order ASC";
      params.push(parseInt(limit), parseInt(offset));
      query += " LIMIT ? OFFSET ?";

      const [skills] = await connection.query(query, params);
      connection.release();

      return res.status(200).json({
        success: true,
        data: skills,
        total: skills.length,
      });
    } catch (error) {
      console.error("Error fetching skills:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // GET: Lấy kỹ năng theo danh mục
  router.get("/skills/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const connection = await pool.getConnection();

      const [skills] = await connection.query(
        "SELECT * FROM skills WHERE category = ? AND is_active = TRUE ORDER BY display_order ASC",
        [category],
      );
      connection.release();

      return res.status(200).json({
        success: true,
        data: skills,
        category: category,
      });
    } catch (error) {
      console.error("Error fetching skills by category:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // PROJECTS (Thung Lũng Dự Án) - ENDPOINTS
  // ==========================================

  // GET: Lấy tất cả dự án
  router.get("/projects", async (req, res) => {
    try {
      const { featured, limit = 20, offset = 0 } = req.query;
      const connection = await pool.getConnection();

      let query = "SELECT * FROM projects WHERE is_active = TRUE";
      const params = [];

      if (featured === "true") {
        query += " AND featured = TRUE";
      }

      query += " ORDER BY display_order ASC LIMIT ? OFFSET ?";
      params.push(parseInt(limit), parseInt(offset));

      const [projects] = await connection.query(query, params);
      const [countResult] = await connection.query(
        featured === "true"
          ? "SELECT COUNT(*) as count FROM projects WHERE is_active = TRUE AND featured = TRUE"
          : "SELECT COUNT(*) as count FROM projects WHERE is_active = TRUE",
      );

      connection.release();

      return res.status(200).json({
        success: true,
        data: projects,
        total: countResult[0].count,
      });
    } catch (error) {
      console.error("Error fetching projects:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // GET: Lấy dự án theo ID
  router.get("/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const connection = await pool.getConnection();

      const [projects] = await connection.query(
        "SELECT * FROM projects WHERE id = ? AND is_active = TRUE",
        [parseInt(id)],
      );
      connection.release();

      if (projects.length === 0) {
        return res
          .status(404)
          .json({ success: false, error: "Project not found" });
      }

      return res.status(200).json({ success: true, data: projects[0] });
    } catch (error) {
      console.error("Error fetching project:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // EDUCATION (Tháp Học Giả) - ENDPOINTS
  // ==========================================

  // GET: Lấy tất cả học vấn
  router.get("/education", async (req, res) => {
    try {
      const connection = await pool.getConnection();

      const [education] = await connection.query(
        "SELECT * FROM education WHERE is_active = TRUE ORDER BY display_order ASC",
      );
      connection.release();

      return res.status(200).json({ success: true, data: education });
    } catch (error) {
      console.error("Error fetching education:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // EXPERIENCE - ENDPOINTS
  // ==========================================

  // GET: Lấy tất cả kinh nghiệm
  router.get("/experience", async (req, res) => {
    try {
      const connection = await pool.getConnection();

      const [experience] = await connection.query(
        "SELECT * FROM experience WHERE is_active = TRUE ORDER BY display_order ASC",
      );
      connection.release();

      return res.status(200).json({ success: true, data: experience });
    } catch (error) {
      console.error("Error fetching experience:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // CONTACT INFO - ENDPOINTS
  // ==========================================

  // GET: Lấy thông tin liên hệ
  router.get("/contact-info", async (req, res) => {
    try {
      const connection = await pool.getConnection();

      const [contactInfo] = await connection.query(
        "SELECT * FROM contact_info WHERE is_active = TRUE ORDER BY display_order ASC",
      );
      connection.release();

      return res.status(200).json({ success: true, data: contactInfo });
    } catch (error) {
      console.error("Error fetching contact info:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // STATISTICS - ENDPOINTS (cho dashboard)
  // ==========================================

  // GET: Thống kê tổng quát
  router.get("/stats/dashboard", async (req, res) => {
    try {
      const connection = await pool.getConnection();

      const [msgCount] = await connection.query(
        "SELECT COUNT(*) as unread FROM messages WHERE status = 0",
      );
      const [projectCount] = await connection.query(
        "SELECT COUNT(*) as count FROM projects WHERE is_active = TRUE",
      );
      const [skillCount] = await connection.query(
        "SELECT COUNT(*) as count FROM skills WHERE is_active = TRUE",
      );
      const [eduCount] = await connection.query(
        "SELECT COUNT(*) as count FROM education WHERE is_active = TRUE",
      );

      connection.release();

      return res.status(200).json({
        success: true,
        stats: {
          unread_messages: msgCount[0].unread,
          total_projects: projectCount[0].count,
          total_skills: skillCount[0].count,
          total_education: eduCount[0].count,
        },
      });
    } catch (error) {
      console.error("Error fetching statistics:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  return router;
};
