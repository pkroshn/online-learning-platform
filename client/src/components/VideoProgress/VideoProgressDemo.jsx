import React, { useState, useEffect } from 'react';
import { BarChart3, Play, CheckCircle, Clock, TrendingUp, RotateCcw } from 'lucide-react';
import VideoPlayerWithProgress from '../VideoPlayer/VideoPlayerWithProgress';
import CourseProgressIndicator from './CourseProgressIndicator';
import VideoProgressTracker from './VideoProgressTracker';

const VideoProgressDemo = () => {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [courseProgress, setCourseProgress] = useState(null);
  const [userStats, setUserStats] = useState(null);

  // Sample course data
  const sampleCourse = {
    id: 1,
    title: 'Complete React Development Course',
    description: 'Master React from basics to advanced concepts',
    videos: [
      {
        id: 1,
        title: 'Introduction to React Hooks',
        description: 'Learn the fundamentals of React Hooks',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration: 596,
        order: 1,
        is_active: true
      },
      {
        id: 2,
        title: 'Advanced JavaScript Patterns',
        description: 'Master advanced JavaScript patterns and techniques',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        duration: 653,
        order: 2,
        is_active: true
      },
      {
        id: 3,
        title: 'CSS Grid Layout Mastery',
        description: 'Complete guide to CSS Grid Layout',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        duration: 15,
        order: 3,
        is_active: true
      }
    ]
  };

  // Mock user stats
  const mockUserStats = {
    totalVideos: 12,
    completedVideos: 8,
    totalWatchedTime: 7200, // 2 hours
    totalVideoTime: 10800, // 3 hours
    averageProgress: 75.5,
    completionRate: 66.7
  };

  // Mock course progress
  const mockCourseProgress = {
    totalVideos: 3,
    completedVideos: 1,
    totalDuration: 1264, // 21 minutes
    watchedDuration: 596, // 10 minutes
    progressPercentage: 33.3,
    isCompleted: false,
    videos: [
      {
        videoId: 1,
        progressPercentage: 100,
        watchedDuration: 596,
        totalDuration: 596,
        isCompleted: true,
        lastWatchedPosition: 596,
        watchCount: 2
      },
      {
        videoId: 2,
        progressPercentage: 0,
        watchedDuration: 0,
        totalDuration: 653,
        isCompleted: false,
        lastWatchedPosition: 0,
        watchCount: 0
      },
      {
        videoId: 3,
        progressPercentage: 0,
        watchedDuration: 0,
        totalDuration: 15,
        isCompleted: false,
        lastWatchedPosition: 0,
        watchCount: 0
      }
    ]
  };

  useEffect(() => {
    setCourseProgress(mockCourseProgress);
    setUserStats(mockUserStats);
  }, []);

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Video Progress Tracking Demo
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Track student video watch progress, resume from last position, and show progress indicators
        </p>
      </div>

      {/* User Stats Overview */}
      {userStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Play className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Videos</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{userStats.totalVideos}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{userStats.completedVideos}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Time Watched</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatDuration(userStats.totalWatchedTime)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completion Rate</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{userStats.completionRate}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Course Progress Indicator */}
      {courseProgress && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <BarChart3 className="h-8 w-8 mr-3" />
            Course Progress Overview
          </h2>
          <CourseProgressIndicator
            courseId={sampleCourse.id}
            courseTitle={sampleCourse.title}
            showDetails={true}
            size="large"
          />
        </div>
      )}

      {/* Video Selection */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Select Video to Watch
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sampleCourse.videos.map((video) => {
            const videoProgress = courseProgress?.videos.find(v => v.videoId === video.id);
            return (
              <div
                key={video.id}
                onClick={() => setSelectedVideo(video)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                  selectedVideo?.id === video.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {video.title}
                  </h3>
                  {videoProgress?.isCompleted && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {video.description}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    {formatDuration(video.duration)}
                  </span>
                  {videoProgress && (
                    <span className="text-blue-600 dark:text-blue-400 font-medium">
                      {Math.round(videoProgress.progressPercentage)}% complete
                    </span>
                  )}
                </div>
                {videoProgress && (
                  <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                    <div
                      className="h-1 bg-blue-500 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(videoProgress.progressPercentage, 100)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Video Player with Progress Tracking */}
      {selectedVideo && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Video Player with Progress Tracking
          </h2>
          <VideoPlayerWithProgress
            videoId={selectedVideo.id}
            courseId={sampleCourse.id}
            src={selectedVideo.video_url}
            title={selectedVideo.title}
            width="100%"
            height="500px"
            showDownload={true}
            showCaptions={true}
          />
        </div>
      )}

      {/* Progress Tracker Demo */}
      {selectedVideo && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Progress Tracker Component
          </h2>
          <VideoProgressTracker
            videoId={selectedVideo.id}
            courseId={sampleCourse.id}
            videoDuration={selectedVideo.duration}
          />
        </div>
      )}

      {/* API Endpoints Info */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Video Progress Tracking API Endpoints
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Progress Management</h4>
            <ul className="space-y-1 text-gray-600 dark:text-gray-400">
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">PUT /api/video-progress/video/:videoId/course/:courseId</code> - Update progress</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/video-progress/video/:videoId</code> - Get video progress</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/video-progress/course/:courseId</code> - Get course progress</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">POST /api/video-progress/video/:videoId/reset</code> - Reset progress</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">User Progress</h4>
            <ul className="space-y-1 text-gray-600 dark:text-gray-400">
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/video-progress/user/courses</code> - Get user courses</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/video-progress/course/:courseId/videos</code> - Get course videos</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/video-progress/stats</code> - Get progress stats</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoProgressDemo;
