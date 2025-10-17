import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, CheckCircle, Clock, BarChart3 } from 'lucide-react';
import axios from 'axios';

const VideoProgressTracker = ({
  videoId,
  courseId,
  videoDuration,
  onProgressUpdate,
  onVideoComplete,
  className = ""
}) => {
  const [progress, setProgress] = useState({
    progressPercentage: 0,
    watchedDuration: 0,
    totalDuration: videoDuration || 0,
    isCompleted: false,
    lastWatchedPosition: 0,
    watchCount: 1
  });
  const [isTracking, setIsTracking] = useState(false);
  const [lastUpdateTime, setLastUpdateTime] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Debounce progress updates to avoid too many API calls
  const updateProgress = useCallback(async (currentTime, totalDuration, isCompleted = false) => {
    const now = Date.now();
    const timeSinceLastUpdate = now - lastUpdateTime;
    
    // Only update if enough time has passed or if video is completed
    if (timeSinceLastUpdate < 5000 && !isCompleted) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await axios.put(
        `/api/video-progress/video/${videoId}/course/${courseId}`,
        {
          currentTime,
          totalDuration,
          isCompleted
        }
      );

      if (response.data.success) {
        const newProgress = response.data.data;
        setProgress(prev => ({
          ...prev,
          ...newProgress,
          totalDuration: totalDuration || prev.totalDuration
        }));
        setLastUpdateTime(now);
        
        // Call parent callback
        if (onProgressUpdate) {
          onProgressUpdate(newProgress);
        }

        // Call completion callback
        if (isCompleted && onVideoComplete) {
          onVideoComplete(newProgress);
        }
      }
    } catch (error) {
      console.error('Error updating video progress:', error);
    } finally {
      setIsLoading(false);
    }
  }, [videoId, courseId, lastUpdateTime, onProgressUpdate, onVideoComplete]);

  // Load existing progress on mount
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const response = await axios.get(`/api/video-progress/video/${videoId}`);
        if (response.data.success) {
          const progressData = response.data.data;
          setProgress(prev => ({
            ...prev,
            ...progressData,
            totalDuration: videoDuration || progressData.totalDuration || prev.totalDuration
          }));
        }
      } catch (error) {
        console.error('Error loading video progress:', error);
      }
    };

    if (videoId) {
      loadProgress();
    }
  }, [videoId, videoDuration]);

  // Reset progress
  const resetProgress = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post(`/api/video-progress/video/${videoId}/reset`);
      if (response.data.success) {
        setProgress(prev => ({
          ...prev,
          progressPercentage: 0,
          watchedDuration: 0,
          isCompleted: false,
          lastWatchedPosition: 0,
          watchCount: prev.watchCount + 1
        }));
        setLastUpdateTime(0);
      }
    } catch (error) {
      console.error('Error resetting video progress:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Format time in MM:SS format
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Get progress color based on percentage
  const getProgressColor = (percentage) => {
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          <BarChart3 className="h-5 w-5 mr-2" />
          Video Progress
        </h3>
        <div className="flex items-center space-x-2">
          {progress.isCompleted && (
            <CheckCircle className="h-5 w-5 text-green-500" />
          )}
          <button
            onClick={resetProgress}
            disabled={isLoading}
            className="p-2 text-gray-500 hover:text-red-500 transition-colors disabled:opacity-50"
            title="Reset Progress"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
          <span>Progress</span>
          <span>{Math.round(progress.progressPercentage)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(progress.progressPercentage)}`}
            style={{ width: `${Math.min(progress.progressPercentage, 100)}%` }}
          />
        </div>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="flex items-center">
          <Clock className="h-4 w-4 text-gray-500 mr-2" />
          <div>
            <p className="text-gray-600 dark:text-gray-400">Watched</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {formatTime(progress.watchedDuration)}
            </p>
          </div>
        </div>
        <div className="flex items-center">
          <Play className="h-4 w-4 text-gray-500 mr-2" />
          <div>
            <p className="text-gray-600 dark:text-gray-400">Total</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {formatTime(progress.totalDuration)}
            </p>
          </div>
        </div>
      </div>

      {/* Resume Position */}
      {progress.lastWatchedPosition > 0 && !progress.isCompleted && (
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            Resume from {formatTime(progress.lastWatchedPosition)}
          </p>
        </div>
      )}

      {/* Completion Status */}
      {progress.isCompleted && (
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
            <p className="text-sm text-green-800 dark:text-green-200">
              Video completed! Watch count: {progress.watchCount}
            </p>
          </div>
        </div>
      )}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="mt-4 flex items-center justify-center">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Updating progress...</span>
        </div>
      )}
    </div>
  );
};

export default VideoProgressTracker;
