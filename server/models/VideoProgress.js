const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const VideoProgress = sequelize.define('VideoProgress', {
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
  video_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'videos',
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
  progress_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 100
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
  total_duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  is_completed: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  last_watched_position: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  watch_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1
    }
  },
  first_watched_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  last_watched_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'video_progress',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'video_id']
    },
    {
      fields: ['user_id', 'course_id']
    },
    {
      fields: ['video_id', 'progress_percentage']
    },
    {
      fields: ['is_completed', 'last_watched_at']
    }
  ]
});

// Instance methods
VideoProgress.prototype.updateProgress = function(currentTime, totalDuration) {
  const progressPercentage = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;
  const isCompleted = progressPercentage >= 90; // Consider 90% as completed
  
  this.watched_duration = Math.floor(currentTime);
  this.total_duration = Math.floor(totalDuration);
  this.progress_percentage = Math.min(progressPercentage, 100);
  this.last_watched_position = Math.floor(currentTime);
  this.is_completed = isCompleted;
  this.last_watched_at = new Date();
  
  if (isCompleted && !this.completed_at) {
    this.completed_at = new Date();
  }
  
  return this;
};

VideoProgress.prototype.getResumePosition = function() {
  return this.last_watched_position;
};

VideoProgress.prototype.getProgressPercentage = function() {
  return parseFloat(this.progress_percentage);
};

VideoProgress.prototype.isVideoCompleted = function() {
  return this.is_completed;
};

// Static methods
VideoProgress.getUserProgress = async function(userId, courseId = null) {
  const whereClause = { user_id: userId };
  if (courseId) {
    whereClause.course_id = courseId;
  }
  
  return await this.findAll({
    where: whereClause,
    include: [
      {
        model: require('./Video'),
        as: 'video',
        attributes: ['id', 'title', 'duration', 'order']
      },
      {
        model: require('./Course'),
        as: 'course',
        attributes: ['id', 'title']
      }
    ],
    order: [['last_watched_at', 'DESC']]
  });
};

VideoProgress.getCourseProgress = async function(userId, courseId) {
  const progress = await this.findAll({
    where: { user_id: userId, course_id: courseId },
    include: [
      {
        model: require('./Video'),
        as: 'video',
        attributes: ['id', 'title', 'duration', 'order']
      }
    ],
    order: [[{ model: require('./Video'), as: 'video' }, 'order', 'ASC']]
  });
  
  const totalVideos = progress.length;
  const completedVideos = progress.filter(p => p.is_completed).length;
  const totalDuration = progress.reduce((sum, p) => sum + (p.total_duration || 0), 0);
  const watchedDuration = progress.reduce((sum, p) => sum + (p.watched_duration || 0), 0);
  const overallProgress = totalVideos > 0 ? (completedVideos / totalVideos) * 100 : 0;
  
  return {
    totalVideos,
    completedVideos,
    totalDuration,
    watchedDuration,
    progressPercentage: overallProgress,
    isCompleted: completedVideos === totalVideos && totalVideos > 0,
    videos: progress
  };
};

module.exports = VideoProgress;
