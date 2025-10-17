import React, { useState, useEffect } from 'react';
import { Play, CheckCircle, Clock, BarChart3, TrendingUp } from 'lucide-react';
import axios from 'axios';

const CourseProgressIndicator = ({
  courseId,
  courseTitle,
  showDetails = false,
  size = 'medium', // 'small', 'medium', 'large'
  className = ""
}) => {
  const [progress, setProgress] = useState({
    totalVideos: 0,
    completedVideos: 0,
    totalDuration: 0,
    watchedDuration: 0,
    progressPercentage: 0,
    isCompleted: false
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCourseProgress = async () => {
      try {
        const response = await axios.get(`/api/video-progress/course/${courseId}`);
        if (response.data.success) {
          setProgress(response.data.data);
        }
      } catch (error) {
        console.error('Error loading course progress:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId) {
      loadCourseProgress();
    }
  }, [courseId]);

  // Format time in hours and minutes
  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Get progress color based on percentage
  const getProgressColor = (percentage) => {
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 50) return 'bg-yellow-500';
    if (percentage >= 25) return 'bg-blue-500';
    return 'bg-gray-400';
  };

  // Get size classes
  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return {
          container: 'p-2',
          progressBar: 'h-1',
          text: 'text-xs',
          icon: 'h-3 w-3'
        };
      case 'large':
        return {
          container: 'p-6',
          progressBar: 'h-3',
          text: 'text-base',
          icon: 'h-6 w-6'
        };
      default: // medium
        return {
          container: 'p-4',
          progressBar: 'h-2',
          text: 'text-sm',
          icon: 'h-4 w-4'
        };
    }
  };

  const sizeClasses = getSizeClasses();

  if (isLoading) {
    return (
      <div className={`animate-pulse ${sizeClasses.container} ${className}`}>
        <div className="flex items-center space-x-2">
          <div className="h-4 w-4 bg-gray-300 rounded"></div>
          <div className="h-2 bg-gray-300 rounded flex-1"></div>
          <div className="h-4 w-8 bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border ${sizeClasses.container} ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          {progress.isCompleted ? (
            <CheckCircle className={`${sizeClasses.icon} text-green-500`} />
          ) : (
            <Play className={`${sizeClasses.icon} text-blue-500`} />
          )}
          <h4 className={`font-medium text-gray-900 dark:text-white ${sizeClasses.text}`}>
            {courseTitle}
          </h4>
        </div>
        <div className={`text-gray-600 dark:text-gray-400 ${sizeClasses.text}`}>
          {Math.round(progress.progressPercentage)}%
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full">
          <div
            className={`${sizeClasses.progressBar} rounded-full transition-all duration-300 ${getProgressColor(progress.progressPercentage)}`}
            style={{ width: `${Math.min(progress.progressPercentage, 100)}%` }}
          />
        </div>
      </div>

      {/* Progress Stats */}
      <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <CheckCircle className={`${sizeClasses.icon} mr-1`} />
            <span className={sizeClasses.text}>
              {progress.completedVideos}/{progress.totalVideos} videos
            </span>
          </div>
          <div className="flex items-center">
            <Clock className={`${sizeClasses.icon} mr-1`} />
            <span className={sizeClasses.text}>
              {formatDuration(progress.watchedDuration)}/{formatDuration(progress.totalDuration)}
            </span>
          </div>
        </div>
        
        {progress.isCompleted && (
          <div className="flex items-center text-green-600 dark:text-green-400">
            <TrendingUp className={`${sizeClasses.icon} mr-1`} />
            <span className={`font-medium ${sizeClasses.text}`}>Completed</span>
          </div>
        )}
      </div>

      {/* Detailed Progress (if showDetails is true) */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className={`text-gray-600 dark:text-gray-400 ${sizeClasses.text}`}>Videos Completed</p>
              <p className={`font-semibold text-gray-900 dark:text-white ${sizeClasses.text}`}>
                {progress.completedVideos} of {progress.totalVideos}
              </p>
            </div>
            <div>
              <p className={`text-gray-600 dark:text-gray-400 ${sizeClasses.text}`}>Time Watched</p>
              <p className={`font-semibold text-gray-900 dark:text-white ${sizeClasses.text}`}>
                {formatDuration(progress.watchedDuration)}
              </p>
            </div>
          </div>
          
          {progress.totalDuration > 0 && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                <span>Time Progress</span>
                <span>{Math.round((progress.watchedDuration / progress.totalDuration) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                <div
                  className="h-1 bg-blue-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((progress.watchedDuration / progress.totalDuration) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseProgressIndicator;
