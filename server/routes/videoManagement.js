const express = require('express');
const router = express.Router();
const videoManagementController = require('../controllers/videoManagementController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  validateId,
  validatePagination,
  handleValidationErrors
} = require('../middleware/validation');
const { body, param } = require('express-validator');

/**
 * @swagger
 * components:
 *   schemas:
 *     VideoUpload:
 *       type: object
 *       required:
 *         - courseId
 *         - title
 *       properties:
 *         courseId:
 *           type: integer
 *           description: The ID of the course
 *         title:
 *           type: string
 *           description: Video title
 *         description:
 *           type: string
 *           description: Video description
 *         order:
 *           type: integer
 *           description: Display order
 *     VideoStats:
 *       type: object
 *       properties:
 *         totalVideos:
 *           type: integer
 *         activeVideos:
 *           type: integer
 *         inactiveVideos:
 *           type: integer
 *         totalDuration:
 *           type: integer
 *         videosByCourse:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               course_id:
 *                 type: integer
 *               count:
 *                 type: integer
 *               course:
 *                 type: object
 *                 properties:
 *                   title:
 *                     type: string
 */

// Validation rules
const validateVideoUpload = [
  body('courseId')
    .isInt({ min: 1 })
    .withMessage('Course ID must be a positive integer'),
  body('title')
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Title must be between 3 and 255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters'),
  body('order')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Order must be a non-negative integer')
];

const validateBulkUpdate = [
  body('videoIds')
    .isArray({ min: 1 })
    .withMessage('Video IDs must be a non-empty array'),
  body('videoIds.*')
    .isInt({ min: 1 })
    .withMessage('Each video ID must be a positive integer'),
  body('action')
    .isIn(['activate', 'deactivate', 'update'])
    .withMessage('Action must be one of: activate, deactivate, update'),
  body('updates')
    .optional()
    .isObject()
    .withMessage('Updates must be an object')
];

/**
 * @swagger
 * /api/video-management/upload:
 *   post:
 *     summary: Upload a new video
 *     tags: [Video Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - video
 *               - courseId
 *               - title
 *             properties:
 *               video:
 *                 type: string
 *                 format: binary
 *                 description: Video file
 *               courseId:
 *                 type: integer
 *                 description: Course ID
 *               title:
 *                 type: string
 *                 description: Video title
 *               description:
 *                 type: string
 *                 description: Video description
 *               order:
 *                 type: integer
 *                 description: Display order
 *     responses:
 *       201:
 *         description: Video uploaded successfully
 *       400:
 *         description: Validation error or no file provided
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Course not found
 */
router.post('/upload',
  authenticate,
  authorize('admin'),
  videoManagementController.upload.single('video'),
  validateVideoUpload,
  handleValidationErrors,
  videoManagementController.uploadVideo
);

/**
 * @swagger
 * /api/video-management/videos:
 *   get:
 *     summary: Get all videos with filtering and pagination
 *     tags: [Video Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Number of items per page
 *       - in: query
 *         name: courseId
 *         schema:
 *           type: integer
 *         description: Filter by course ID
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in title or description
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, active, inactive]
 *         description: Filter by status
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [created_at, updated_at, title, duration]
 *           default: created_at
 *         description: Sort by field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Videos retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/videos',
  authenticate,
  authorize('admin'),
  validatePagination,
  handleValidationErrors,
  videoManagementController.getAllVideos
);

/**
 * @swagger
 * /api/video-management/stats:
 *   get:
 *     summary: Get video statistics
 *     tags: [Video Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/VideoStats'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/stats',
  authenticate,
  authorize('admin'),
  videoManagementController.getVideoStats
);

/**
 * @swagger
 * /api/video-management/bulk-update:
 *   put:
 *     summary: Bulk update videos
 *     tags: [Video Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - videoIds
 *               - action
 *             properties:
 *               videoIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Array of video IDs
 *               action:
 *                 type: string
 *                 enum: [activate, deactivate, update]
 *                 description: Action to perform
 *               updates:
 *                 type: object
 *                 description: Updates to apply (required for 'update' action)
 *     responses:
 *       200:
 *         description: Videos updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.put('/bulk-update',
  authenticate,
  authorize('admin'),
  validateBulkUpdate,
  handleValidationErrors,
  videoManagementController.bulkUpdateVideos
);

/**
 * @swagger
 * /api/video-management/videos/{id}:
 *   delete:
 *     summary: Delete a video
 *     tags: [Video Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Video ID
 *     responses:
 *       200:
 *         description: Video deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Video not found
 */
router.delete('/videos/:id',
  param('id').isInt({ min: 1 }).withMessage('Video ID must be a positive integer'),
  handleValidationErrors,
  authenticate,
  authorize('admin'),
  videoManagementController.deleteVideo
);

module.exports = router;
