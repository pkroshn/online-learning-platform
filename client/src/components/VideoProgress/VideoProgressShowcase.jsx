import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Play, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  RotateCcw,
  BookOpen,
  Users,
  Award,
  Target
} from 'lucide-react';
import VideoPlayerWithProgress from '../VideoPlayer/VideoPlayerWithProgress';
import CourseProgressIndicator from './CourseProgressIndicator';
import VideoProgressTracker from './VideoProgressTracker';

const VideoProgressShowcase = () => {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Sample data
  const sampleCourses = [
    {
      id: 1,
      title: 'Complete React Development Course',
      description: 'Master React from basics to advanced concepts',
      instructor: 'John Doe',
      level: 'Intermediate',
      category: 'Programming',
      thumbnail: '',
      videos: [
        {
          id: 1,
          title: 'Introduction to React Hooks',
          description: 'Learn the fundamentals of React Hooks in this comprehensive tutorial.',
          video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          duration: 596,
          order: 1,
          is_active: true
        },
        {
          id: 2,
          title: 'Advanced JavaScript Patterns',
          description: 'Master advanced JavaScript patterns and techniques for better code.',
          video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
          duration: 653,
          order: 2,
          is_active: true
        },
        {
          id: 3,
          title: 'CSS Grid Layout Mastery',
          description: 'Complete guide to CSS Grid Layout for modern web development.',
          video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          duration: 15,
          order: 3,
          is_active: true
        }
      ],
      progress: {
        totalVideos: 3,
        completedVideos: 1,
        totalDuration: 1264,
        watchedDuration: 596,
        progressPercentage: 33.3,
        isCompleted: false
      }
    },
    {
      id: 2,
      title: 'JavaScript Fundamentals',
      description: 'Learn JavaScript from scratch with practical examples',
      instructor: 'Jane Smith',
      level: 'Beginner',
      category: 'Programming',
      thumbnail: '',
      videos: [
        {
          id: 4,
          title: 'Variables and Data Types',
          description: 'Understanding JavaScript variables and different data types.',
          video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          duration: 300,
          order: 1,
          is_active: true
        },
        {
          id: 5,
          title: 'Functions and Scope',
          description: 'Deep dive into JavaScript functions and scope concepts.',
          video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
          duration: 450,
          order: 2,
          is_active: true
        }
      ],
      progress: {
        totalVideos: 2,
        completedVideos: 2,
        totalDuration: 750,
        watchedDuration: 750,
        progressPercentage: 100,
        isCompleted: true
      }
    }
  ];

  const mockUserStats = {
    totalCourses: 5,
    completedCourses: 1,
    totalVideos: 12,
    completedVideos: 8,
    totalWatchedTime: 14400, // 4 hours
    totalVideoTime: 21600, // 6 hours
    averageProgress: 75.5,
    completionRate: 66.7,
    streakDays: 7,
    lastActivity: '2024-01-15T10:30:00Z'
  };

  useEffect(() => {
    setUserStats(mockUserStats);
    setSelectedCourse(sampleCourses[0]);
  }, []);

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'courses', name: 'My Courses', icon: BookOpen },
    { id: 'progress', name: 'Progress Tracking', icon: Target },
    { id: 'analytics', name: 'Analytics', icon: TrendingUp }
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Video Progress Tracking System
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Complete video progress tracking with resume functionality, progress indicators, and analytics
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && userStats && (
            <div className="space-y-8">
              {/* User Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
                  <div className="flex items-center">
                    <BookOpen className="h-8 w-8 mr-3" />
                    <div>
                      <p className="text-blue-100">Total Courses</p>
                      <p className="text-3xl font-bold">{userStats.totalCourses}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
                  <div className="flex items-center">
                    <CheckCircle className="h-8 w-8 mr-3" />
                    <div>
                      <p className="text-green-100">Completed</p>
                      <p className="text-3xl font-bold">{userStats.completedCourses}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-6 text-white">
                  <div className="flex items-center">
                    <Clock className="h-8 w-8 mr-3" />
                    <div>
                      <p className="text-yellow-100">Time Watched</p>
                      <p className="text-3xl font-bold">{formatDuration(userStats.totalWatchedTime)}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 mr-3" />
                    <div>
                      <p className="text-purple-100">Completion Rate</p>
                      <p className="text-3xl font-bold">{userStats.completionRate}%</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Recent Activity
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                      <span className="text-gray-900 dark:text-white">Completed "CSS Grid Layout Mastery"</span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">2 hours ago</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center">
                      <Play className="h-5 w-5 text-blue-500 mr-3" />
                      <span className="text-gray-900 dark:text-white">Started "Advanced JavaScript Patterns"</span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">1 day ago</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center">
                      <Award className="h-5 w-5 text-yellow-500 mr-3" />
                      <span className="text-gray-900 dark:text-white">Achieved 7-day learning streak!</span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">3 days ago</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Courses Tab */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                My Courses
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {sampleCourses.map((course) => (
                  <div
                    key={course.id}
                    className={`p-6 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      selectedCourse?.id === course.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                    onClick={() => setSelectedCourse(course)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {course.title}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          by {course.instructor}
                        </p>
                      </div>
                      {course.progress.isCompleted && (
                        <CheckCircle className="h-6 w-6 text-green-500" />
                      )}
                    </div>
                    
                    <CourseProgressIndicator
                      courseId={course.id}
                      courseTitle={course.title}
                      showDetails={true}
                      size="medium"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Progress Tracking Tab */}
          {activeTab === 'progress' && selectedCourse && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                Progress Tracking - {selectedCourse.title}
              </h3>
              
              {/* Course Progress Overview */}
              <CourseProgressIndicator
                courseId={selectedCourse.id}
                courseTitle={selectedCourse.title}
                showDetails={true}
                size="large"
              />

              {/* Video List */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Course Videos
                </h4>
                {selectedCourse.videos.map((video) => (
                  <div
                    key={video.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                      selectedVideo?.id === video.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                    onClick={() => setSelectedVideo(video)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                          <Play className="h-6 w-6 text-gray-500" />
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-900 dark:text-white">
                            {video.title}
                          </h5>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {formatDuration(video.duration)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          Video {video.order}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Video Player */}
              {selectedVideo && (
                <div className="mt-8">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Video Player with Progress Tracking
                  </h4>
                  <VideoPlayerWithProgress
                    videoId={selectedVideo.id}
                    courseId={selectedCourse.id}
                    src={selectedVideo.video_url}
                    title={selectedVideo.title}
                    width="100%"
                    height="500px"
                    showDownload={true}
                    showCaptions={true}
                  />
                </div>
              )}
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && userStats && (
            <div className="space-y-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                Learning Analytics
              </h3>
              
              {/* Progress Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Course Completion
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Completed Courses</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {userStats.completedCourses}/{userStats.totalCourses}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div
                        className="h-3 bg-green-500 rounded-full transition-all duration-300"
                        style={{ width: `${(userStats.completedCourses / userStats.totalCourses) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Video Progress
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Completed Videos</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {userStats.completedVideos}/{userStats.totalVideos}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div
                        className="h-3 bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${(userStats.completedVideos / userStats.totalVideos) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Time Analytics */}
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Time Analytics
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {formatDuration(userStats.totalWatchedTime)}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Time Watched</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                      {formatDuration(userStats.totalVideoTime)}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Course Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                      {userStats.streakDays}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Day Streak</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* API Documentation */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Video Progress Tracking API
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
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
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">User Progress & Analytics</h4>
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

export default VideoProgressShowcase;
