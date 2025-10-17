const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CourseProgress = sequelize.define('CourseProgress', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  total_videos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  completed_videos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  total_duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  watched_duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  progress_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 100
    }
  },
  is_completed: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  started_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  last_accessed_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'course_progress',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'course_id']
    },
    {
      fields: ['user_id', 'progress_percentage']
    },
    {
      fields: ['course_id', 'is_completed']
    }
  ]
});

// Instance methods
CourseProgress.prototype.updateProgress = function(videoProgressData) {
  const { totalVideos, completedVideos, totalDuration, watchedDuration } = videoProgressData;
  
  this.total_videos = totalVideos;
  this.completed_videos = completedVideos;
  this.total_duration = totalDuration;
  this.watched_duration = watchedDuration;
  this.progress_percentage = totalVideos > 0 ? (completedVideos / totalVideos) * 100 : 0;
  this.is_completed = completedVideos === totalVideos && totalVideos > 0;
  this.last_accessed_at = new Date();
  
  if (this.is_completed && !this.completed_at) {
    this.completed_at = new Date();
  }
  
  return this;
};

CourseProgress.prototype.getProgressPercentage = function() {
  return parseFloat(this.progress_percentage);
};

CourseProgress.prototype.isCourseCompleted = function() {
  return this.is_completed;
};

CourseProgress.prototype.getTimeRemaining = function() {
  const remainingDuration = this.total_duration - this.watched_duration;
  return Math.max(0, remainingDuration);
};

// Static methods
CourseProgress.getUserCourses = async function(userId) {
  return await this.findAll({
    where: { user_id: userId },
    include: [
      {
        model: require('./Course'),
        as: 'course',
        attributes: ['id', 'title', 'description', 'thumbnail', 'instructor']
      }
    ],
    order: [['last_accessed_at', 'DESC']]
  });
};

CourseProgress.getCourseStats = async function(courseId) {
  const stats = await this.findAll({
    where: { course_id: courseId },
    attributes: [
      'progress_percentage',
      'is_completed',
      'completed_at'
    ]
  });
  
  const totalStudents = stats.length;
  const completedStudents = stats.filter(s => s.is_completed).length;
  const averageProgress = stats.reduce((sum, s) => sum + parseFloat(s.progress_percentage), 0) / totalStudents || 0;
  
  return {
    totalStudents,
    completedStudents,
    averageProgress: Math.round(averageProgress * 100) / 100,
    completionRate: totalStudents > 0 ? (completedStudents / totalStudents) * 100 : 0
  };
};

CourseProgress.initializeCourseProgress = async function(userId, courseId) {
  // Get course videos
  const Video = require('./Video');
  const videos = await Video.findAll({
    where: { course_id: courseId, is_active: true },
    attributes: ['id', 'duration']
  });
  
  const totalVideos = videos.length;
  const totalDuration = videos.reduce((sum, video) => sum + (video.duration || 0), 0);
  
  // Create or update course progress
  const [courseProgress, created] = await this.findOrCreate({
    where: { user_id: userId, course_id: courseId },
    defaults: {
      total_videos: totalVideos,
      total_duration: totalDuration,
      progress_percentage: 0.00,
      is_completed: false
    }
  });
  
  if (!created) {
    courseProgress.total_videos = totalVideos;
    courseProgress.total_duration = totalDuration;
    await courseProgress.save();
  }
  
  return courseProgress;
};

module.exports = CourseProgress;
