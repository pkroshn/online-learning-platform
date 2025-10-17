const { Video, Course, User } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');
const ffmpeg = require('fluent-ffmpeg');

/**
 * Process uploaded video: get duration & generate thumbnail
 * @param {string} filePath - path to uploaded video
 * @param {string} uploadDir - directory to save thumbnail
 * @returns {Promise<{duration: number, thumbnail: string}>}
 */
const processVideo = (filePath, uploadDir) => {
  return new Promise((resolve, reject) => {
    const filename = path.basename(filePath, path.extname(filePath));
    const thumbnailPath = path.join(uploadDir, `${filename}-thumbnail.png`);

    // Get video duration
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) return reject(err);
      const duration = Math.floor(metadata.format.duration);

      // Generate thumbnail
      ffmpeg(filePath)
        .on('end', () => resolve({
          duration,
          thumbnail: `/uploads/videos/${path.basename(thumbnailPath)}`
        }))
        .on('error', (err) => reject(err))
        .screenshots({
          count: 1,
          folder: uploadDir,
          filename: `${filename}-thumbnail.png`,
          size: '320x240'
        });
    });
  });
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

/**
 * Get all videos for a specific course
 */
const getVideosByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const course = await Course.findByPk(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const { count, rows: videos } = await Video.findAndCountAll({
      where: { course_id: courseId, is_active: true },
      limit: parseInt(limit),
      offset,
      order: [['order', 'ASC'], ['created_at', 'ASC']],
      include: [{ model: Course, as: 'course', attributes: ['id', 'title', 'instructor'] }]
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
    res.status(500).json({ success: false, message: 'Error fetching videos', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

/**
 * Get a single video by ID
 */
const getVideoById = async (req, res) => {
  try {
    const { id } = req.params;
    const video = await Video.findByPk(id, {
      include: [{ model: Course, as: 'course', attributes: ['id', 'title', 'instructor', 'description'] }]
    });

    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });

    res.json({ success: true, data: video });
  } catch (error) {
    console.error('Error fetching video:', error);
    res.status(500).json({ success: false, message: 'Error fetching video', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

/**
 * Create a new video (with file upload support)
 */
const createVideo = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, description, order } = req.body;

    const course = await Course.findByPk(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    // Initialize videoUrl, duration, thumbnail
    let videoUrl = req.body?.video_url || null;
    let duration = req.body?.duration || 0;
    let thumbnailUrl = null;

    if (req.file) {
      const uploadDir = path.join(__dirname, '../uploads/videos');
      videoUrl = `/uploads/videos/${req.file.filename}`;

      // Process uploaded video
      const result = await processVideo(req.file.path, uploadDir);
      duration = result.duration || 0;
      thumbnailUrl = result.thumbnail || null;
    }

    const video = await Video.create({
      course_id: courseId,
      title,
      description,
      video_url: videoUrl,
      thumbnail_url: thumbnailUrl,
      duration,
      order: order || 0,
      is_active: true
    });

    await updateCourseVideoStats(courseId);

    res.status(201).json({ success: true, message: 'Video created successfully', data: video });
  } catch (error) {
    console.error('Error creating video:', error);
    res.status(500).json({ success: false, message: 'Error creating video', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

/**
 * Update a video
 */
const updateVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, video_url, duration, order, is_active } = req.body;

    const video = await Video.findByPk(id);
    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });

    await video.update({ title, description, video_url, duration, order, is_active });

    if (duration !== undefined) await updateCourseVideoStats(video.course_id);

    res.json({ success: true, message: 'Video updated successfully', data: video });
  } catch (error) {
    console.error('Error updating video:', error);
    res.status(500).json({ success: false, message: 'Error updating video', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

/**
 * Delete a video (soft delete)
 */
const deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const video = await Video.findByPk(id);
    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });

    await video.update({ is_active: false });
    await updateCourseVideoStats(video.course_id);

    res.json({ success: true, message: 'Video deleted successfully' });
  } catch (error) {
    console.error('Error deleting video:', error);
    res.status(500).json({ success: false, message: 'Error deleting video', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

/**
 * Reorder videos in a course
 */
const reorderVideos = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { videoOrders } = req.body;

    if (!Array.isArray(videoOrders)) return res.status(400).json({ success: false, message: 'videoOrders must be an array' });

    for (const { id, order } of videoOrders) {
      await Video.update({ order }, { where: { id, course_id: courseId } });
    }

    res.json({ success: true, message: 'Videos reordered successfully' });
  } catch (error) {
    console.error('Error reordering videos:', error);
    res.status(500).json({ success: false, message: 'Error reordering videos', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

module.exports = {
  getVideosByCourse,
  getVideoById,
  createVideo,
  updateVideo,
  deleteVideo,
  reorderVideos
};
