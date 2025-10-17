const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { Video, Course } = require('../models'); // Adjust path if needed

// Upload folder
const UPLOAD_DIR = process.env.VIDEO_UPLOAD_DIR || path.join(__dirname, '..', 'uploads', 'videos');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, unique);
  }
});

// File validation
const MAX_SIZE = Number(process.env.VIDEO_MAX_BYTES) || 250 * 1024 * 1024; // 250MB
const allowed = ['video/mp4','video/x-matroska','video/webm','video/quicktime','video/mpeg'];

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Invalid file type. Allowed: MP4, MKV, WEBM, MOV, MPEG'));
  }
});

// POST /api/videos/upload
router.post('/upload', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const courseId = req.body.courseId;
    const course = await Course.findByPk(courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const video = await Video.create({
      courseId: course.id,
      title: req.body.title || req.file.originalname,
      originalFilename: req.file.originalname,
      storageProvider: 'local',
      fileKey: req.file.filename,
      fileUrl: `/uploads/videos/${req.file.filename}`,
      size: req.file.size,
      mimeType: req.file.mimetype,
      uploadBy: req.user ? req.user.id : null
    });

    return res.json({ success: true, video });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

// GET video info
router.get('/:id', async (req, res) => {
  const video = await Video.findByPk(req.params.id);
  if (!video) return res.status(404).json({ error: 'Not found' });
  res.json(video);
});

module.exports = router;
