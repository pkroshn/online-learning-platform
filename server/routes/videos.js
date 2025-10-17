const express = require('express');
const router = express.Router();
const videoController = require('../controllers/videoController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  validateId,
  validatePagination,
  handleValidationErrors
} = require('../middleware/validation');
const { body, param } = require('express-validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ---------------- Multer setup ----------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/videos');
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /mp4|mov|avi|webm/;
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only video files are allowed (mp4, mov, avi, webm)'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 250 * 1024 * 1024 } // 250MB
});

// ---------------- Validation ----------------
const validateVideo = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Title must be between 3 and 255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters'),
  body('video_url')
    .optional()
    .isURL()
    .withMessage('Video URL must be a valid URL'),
  body('duration')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Duration must be a non-negative integer'),
  body('order')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Order must be a non-negative integer'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean')
];

const validateVideoOrders = [
  body('videoOrders')
    .isArray({ min: 1 })
    .withMessage('videoOrders must be a non-empty array'),
  body('videoOrders.*.id')
    .isInt({ min: 1 })
    .withMessage('Each video order must have a valid id'),
  body('videoOrders.*.order')
    .isInt({ min: 0 })
    .withMessage('Each video order must have a valid order')
];

// ---------------- Routes ----------------

// GET all videos by course
router.get(
  '/course/:courseId',
  param('courseId').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
  validatePagination,
  handleValidationErrors,
  videoController.getVideosByCourse
);

// GET video by ID
router.get(
  '/:id',
  param('id').isInt({ min: 1 }).withMessage('Video ID must be a positive integer'),
  handleValidationErrors,
  videoController.getVideoById
);

// POST create video for a course (Admin + file upload)
router.post(
  '/course/:courseId',
  authenticate,
  authorize('admin'),
  upload.single('video_file'), // accepts file field "video_file"
  param('courseId').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
  validateVideo,
  handleValidationErrors,
  async (req, res, next) => {
    try {
      // If a file is uploaded, set video_url to the file path
      if (req.file) {
        req.body.video_url = `/uploads/videos/${req.file.filename}`;
      }

      // Call the original controller function
      await videoController.createVideo(req, res, next);
    } catch (err) {
      next(err);
    }
  }
);

// PUT update video
router.put(
  '/:id',
  param('id').isInt({ min: 1 }).withMessage('Video ID must be a positive integer'),
  validateVideo,
  handleValidationErrors,
  authenticate,
  authorize('admin'),
  videoController.updateVideo
);

// DELETE video
router.delete(
  '/:id',
  param('id').isInt({ min: 1 }).withMessage('Video ID must be a positive integer'),
  handleValidationErrors,
  authenticate,
  authorize('admin'),
  videoController.deleteVideo
);

// PUT reorder videos
router.put(
  '/course/:courseId/reorder',
  param('courseId').isInt({ min: 1 }).withMessage('Course ID must be a positive integer'),
  validateVideoOrders,
  handleValidationErrors,
  authenticate,
  authorize('admin'),
  videoController.reorderVideos
);

module.exports = router;
