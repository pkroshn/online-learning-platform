const { VideoProgress, CourseProgress, Video, Course, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Update video progress for a user
 */
const updateVideoProgress = async (req, res) => {
  try {
    const { videoId, courseId } = req.params;
    const { currentTime, totalDuration, isCompleted } = req.body;
    const userId = req.user.id;

    // Validate video exists and belongs to course
    const video = await Video.findOne({
      where: { 
        id: videoId, 
        course_id: courseId,
        is_active: true 
      }
    });

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found or not accessible'
      });
    }

    // Find or create video progress
    const [videoProgress, created] = await VideoProgress.findOrCreate({
      where: { 
        user_id: userId, 
        video_id: videoId 
      },
      defaults: {
        course_id: courseId,
        total_duration: Math.floor(totalDuration || video.duration || 0)
      }
    });

    // Update progress
    videoProgress.updateProgress(currentTime, totalDuration || video.duration || 0);
    
    if (isCompleted) {
      videoProgress.is_completed = true;
      videoProgress.completed_at = new Date();
    }

    await videoProgress.save();

    // Update course progress
    await updateCourseProgress(userId, courseId);

    res.json({
      success: true,
      message: 'Video progress updated successfully',
      data: {
        videoId: videoProgress.video_id,
        progressPercentage: videoProgress.getProgressPercentage(),
        watchedDuration: videoProgress.watched_duration,
        totalDuration: videoProgress.total_duration,
        isCompleted: videoProgress.is_completed,
        lastWatchedPosition: videoProgress.last_watched_position
      }
    });
  } catch (error) {
    console.error('Error updating video progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating video progress',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get video progress for a user
 */
const getVideoProgress = async (req, res) => {
  try {
    const { videoId } = req.params;
    const userId = req.user.id;

    const videoProgress = await VideoProgress.findOne({
      where: { 
        user_id: userId, 
        video_id: videoId 
      },
      include: [
        {
          model: Video,
          as: 'video',
          attributes: ['id', 'title', 'duration', 'order']
        }
      ]
    });

    if (!videoProgress) {
      return res.json({
        success: true,
        data: {
          videoId: parseInt(videoId),
          progressPercentage: 0,
          watchedDuration: 0,
          totalDuration: 0,
          isCompleted: false,
          lastWatchedPosition: 0
        }
      });
    }

    res.json({
      success: true,
      data: {
        videoId: videoProgress.video_id,
        progressPercentage: videoProgress.getProgressPercentage(),
        watchedDuration: videoProgress.watched_duration,
        totalDuration: videoProgress.total_duration,
        isCompleted: videoProgress.is_completed,
        lastWatchedPosition: videoProgress.last_watched_position,
        watchCount: videoProgress.watch_count,
        firstWatchedAt: videoProgress.first_watched_at,
        lastWatchedAt: videoProgress.last_watched_at,
        completedAt: videoProgress.completed_at
      }
    });
  } catch (error) {
    console.error('Error getting video progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting video progress',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get course progress for a user
 */
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const courseProgress = await VideoProgress.getCourseProgress(userId, courseId);

    res.json({
      success: true,
      data: courseProgress
    });
  } catch (error) {
    console.error('Error getting course progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting course progress',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get all user's course progress
 */
const getUserProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, status = 'all' } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Build where clause for status filtering
    let whereClause = { user_id: userId };
    if (status === 'completed') {
      whereClause.is_completed = true;
    } else if (status === 'in_progress') {
      whereClause.is_completed = false;
    }

    const { count, rows: courseProgress } = await CourseProgress.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'title', 'description', 'thumbnail', 'instructor', 'level', 'category']
        }
      ],
      order: [['last_accessed_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        courses: courseProgress,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / parseInt(limit)),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error getting user progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting user progress',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get video progress for a specific course
 */
const getCourseVideoProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const videoProgress = await VideoProgress.getUserProgress(userId, courseId);

    res.json({
      success: true,
      data: videoProgress
    });
  } catch (error) {
    console.error('Error getting course video progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting course video progress',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Reset video progress
 */
const resetVideoProgress = async (req, res) => {
  try {
    const { videoId } = req.params;
    const userId = req.user.id;

    const videoProgress = await VideoProgress.findOne({
      where: { 
        user_id: userId, 
        video_id: videoId 
      }
    });

    if (!videoProgress) {
      return res.status(404).json({
        success: false,
        message: 'Video progress not found'
      });
    }

    // Reset progress
    videoProgress.progress_percentage = 0;
    videoProgress.watched_duration = 0;
    videoProgress.is_completed = false;
    videoProgress.last_watched_position = 0;
    videoProgress.completed_at = null;
    videoProgress.watch_count += 1;

    await videoProgress.save();

    // Update course progress
    await updateCourseProgress(userId, videoProgress.course_id);

    res.json({
      success: true,
      message: 'Video progress reset successfully'
    });
  } catch (error) {
    console.error('Error resetting video progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting video progress',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get progress statistics for admin
 */
const getProgressStats = async (req, res) => {
  try {
    const { courseId } = req.query;
    const userId = req.user.id;

    let whereClause = { user_id: userId };
    if (courseId) {
      whereClause.course_id = courseId;
    }

    const videoProgress = await VideoProgress.findAll({
      where: whereClause,
      attributes: [
        'progress_percentage',
        'is_completed',
        'watched_duration',
        'total_duration',
        'last_watched_at'
      ]
    });

    const totalVideos = videoProgress.length;
    const completedVideos = videoProgress.filter(p => p.is_completed).length;
    const totalWatchedTime = videoProgress.reduce((sum, p) => sum + (p.watched_duration || 0), 0);
    const totalVideoTime = videoProgress.reduce((sum, p) => sum + (p.total_duration || 0), 0);
    const averageProgress = totalVideos > 0 ? 
      videoProgress.reduce((sum, p) => sum + parseFloat(p.progress_percentage), 0) / totalVideos : 0;

    res.json({
      success: true,
      data: {
        totalVideos,
        completedVideos,
        totalWatchedTime,
        totalVideoTime,
        averageProgress: Math.round(averageProgress * 100) / 100,
        completionRate: totalVideos > 0 ? (completedVideos / totalVideos) * 100 : 0
      }
    });
  } catch (error) {
    console.error('Error getting progress stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting progress statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Helper function to update course progress
 */
const updateCourseProgress = async (userId, courseId) => {
  try {
    // Get all video progress for this course
    const videoProgress = await VideoProgress.findAll({
      where: { user_id: userId, course_id: courseId }
    });

    const totalVideos = videoProgress.length;
    const completedVideos = videoProgress.filter(p => p.is_completed).length;
    const totalDuration = videoProgress.reduce((sum, p) => sum + (p.total_duration || 0), 0);
    const watchedDuration = videoProgress.reduce((sum, p) => sum + (p.watched_duration || 0), 0);

    // Update or create course progress
    const [courseProgress, created] = await CourseProgress.findOrCreate({
      where: { user_id: userId, course_id: courseId },
      defaults: {
        total_videos: totalVideos,
        completed_videos: completedVideos,
        total_duration: totalDuration,
        watched_duration: watchedDuration,
        progress_percentage: totalVideos > 0 ? (completedVideos / totalVideos) * 100 : 0,
        is_completed: completedVideos === totalVideos && totalVideos > 0
      }
    });

    if (!created) {
      courseProgress.updateProgress({
        totalVideos,
        completedVideos,
        totalDuration,
        watchedDuration
      });
      await courseProgress.save();
    }
  } catch (error) {
    console.error('Error updating course progress:', error);
  }
};

module.exports = {
  updateVideoProgress,
  getVideoProgress,
  getCourseProgress,
  getUserProgress,
  getCourseVideoProgress,
  resetVideoProgress,
  getProgressStats
};
