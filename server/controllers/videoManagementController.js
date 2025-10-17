const { Video, Course, User } = require('../models');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

// Configure multer for video uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/videos');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `video-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/mov'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only video files are allowed.'), false);
    }
  }
});

/**
 * Upload video file
 */
const uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No video file provided'
      });
    }

    const { courseId, title, description, order } = req.body;

    // Validate course exists
    const course = await Course.findByPk(courseId);
    if (!course) {
      // Clean up uploaded file
      await fs.unlink(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Create video record
    const video = await Video.create({
      course_id: courseId,
      title: title || req.file.originalname.replace(/\.[^/.]+$/, ""),
      description: description || '',
      video_url: `/uploads/videos/${req.file.filename}`,
      duration: 0, // Will be updated when video is processed
      order: order || 0,
      is_active: true
    });

    // Update course video stats
    await updateCourseVideoStats(courseId);

    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully',
      data: {
        id: video.id,
        title: video.title,
        description: video.description,
        video_url: video.video_url,
        duration: video.duration,
        order: video.order,
        is_active: video.is_active,
        course_id: video.course_id
      }
    });
  } catch (error) {
    console.error('Error uploading video:', error);
    
    // Clean up uploaded file if it exists
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error cleaning up file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error uploading video',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get all videos with filtering and pagination
 */
const getAllVideos = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      courseId,
      search,
      status,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Build where clause
    const whereClause = {};
    
    if (courseId) {
      whereClause.course_id = courseId;
    }
    
    if (status && status !== 'all') {
      whereClause.is_active = status === 'active';
    }
    
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows: videos } = await Video.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset,
      order: [[sortBy, sortOrder.toUpperCase()]],
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'title', 'instructor']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        videos,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / parseInt(limit)),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching videos',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get video statistics
 */
const getVideoStats = async (req, res) => {
  try {
    const totalVideos = await Video.count();
    const activeVideos = await Video.count({ where: { is_active: true } });
    const inactiveVideos = await Video.count({ where: { is_active: false } });
    
    // Get total duration
    const videos = await Video.findAll({
      where: { is_active: true },
      attributes: ['duration']
    });
    const totalDuration = videos.reduce((sum, video) => sum + (video.duration || 0), 0);

    // Get videos by course
    const videosByCourse = await Video.findAll({
      attributes: [
        'course_id',
        [Video.sequelize.fn('COUNT', Video.sequelize.col('id')), 'count']
      ],
      group: ['course_id'],
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['title']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        totalVideos,
        activeVideos,
        inactiveVideos,
        totalDuration,
        videosByCourse
      }
    });
  } catch (error) {
    console.error('Error fetching video stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching video statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Bulk update videos
 */
const bulkUpdateVideos = async (req, res) => {
  try {
    const { videoIds, action, updates } = req.body;

    if (!Array.isArray(videoIds) || videoIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Video IDs are required'
      });
    }

    let updateData = {};
    
    switch (action) {
      case 'activate':
        updateData = { is_active: true };
        break;
      case 'deactivate':
        updateData = { is_active: false };
        break;
      case 'update':
        updateData = updates;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action'
        });
    }

    const [affectedCount] = await Video.update(updateData, {
      where: { id: { [Op.in]: videoIds } }
    });

    // Update course video stats for affected courses
    const videos = await Video.findAll({
      where: { id: { [Op.in]: videoIds } },
      attributes: ['course_id']
    });
    
    const courseIds = [...new Set(videos.map(v => v.course_id))];
    for (const courseId of courseIds) {
      await updateCourseVideoStats(courseId);
    }

    res.json({
      success: true,
      message: `${affectedCount} videos updated successfully`,
      data: { affectedCount }
    });
  } catch (error) {
    console.error('Error bulk updating videos:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating videos',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Delete video file and record
 */
const deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;

    const video = await Video.findByPk(id);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Delete file from filesystem
    if (video.video_url) {
      const filePath = path.join(__dirname, '..', video.video_url);
      try {
        await fs.unlink(filePath);
      } catch (fileError) {
        console.warn('Could not delete video file:', fileError.message);
      }
    }

    // Delete video record
    await video.destroy();

    // Update course video stats
    await updateCourseVideoStats(video.course_id);

    res.json({
      success: true,
      message: 'Video deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting video:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting video',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Helper function to update course video statistics
 */
const updateCourseVideoStats = async (courseId) => {
  try {
    const videos = await Video.findAll({
      where: { 
        course_id: courseId,
        is_active: true 
      },
      attributes: ['duration']
    });

    const totalDuration = videos.reduce((sum, video) => sum + (video.duration || 0), 0);
    const videoCount = videos.length;

    await Course.update(
      { 
        total_duration: totalDuration,
        video_count: videoCount 
      },
      { where: { id: courseId } }
    );
  } catch (error) {
    console.error('Error updating course video stats:', error);
  }
};

module.exports = {
  uploadVideo,
  getAllVideos,
  getVideoStats,
  bulkUpdateVideos,
  deleteVideo,
  upload // Export multer middleware
};
