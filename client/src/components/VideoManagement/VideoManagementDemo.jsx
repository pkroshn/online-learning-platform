import React, { useState } from 'react';
import { VideoCameraIcon, UploadIcon, SettingsIcon, EyeIcon } from '@heroicons/react/24/outline';
import VideoUploadForm from '../forms/VideoUploadForm';
import VideoPreview from '../VideoPreview/VideoPreview';
import VideoPlayer from '../VideoPlayer/VideoPlayer';

const VideoManagementDemo = () => {
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);

  // Sample videos for demo
  const sampleVideos = [
    {
      id: 1,
      title: 'Introduction to React Hooks',
      description: 'Learn the fundamentals of React Hooks in this comprehensive tutorial.',
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      duration: 596,
      order: 1,
      is_active: true,
      thumbnail: '',
      course_id: 1
    },
    {
      id: 2,
      title: 'Advanced JavaScript Patterns',
      description: 'Master advanced JavaScript patterns and techniques for better code.',
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      duration: 653,
      order: 2,
      is_active: true,
      thumbnail: '',
      course_id: 1
    },
    {
      id: 3,
      title: 'CSS Grid Layout Mastery',
      description: 'Complete guide to CSS Grid Layout for modern web development.',
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      duration: 15,
      order: 3,
      is_active: false,
      thumbnail: '',
      course_id: 1
    }
  ];

  const handleVideoSelect = (video) => {
    setSelectedVideo(video);
    setShowPlayer(true);
  };

  const handleVideosChange = (newVideos) => {
    setVideos(newVideos);
  };

  const displayVideos = videos.length > 0 ? videos : sampleVideos;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Video Management System Demo
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Comprehensive video management solution with upload, preview, and playback capabilities
        </p>
      </div>

      {/* Features Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <UploadIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-3">
              Video Upload
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Drag & drop video upload with progress tracking, validation, and automatic processing.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <EyeIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-3">
              Video Preview
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Interactive video previews with hover controls, duration display, and quick actions.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <SettingsIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-3">
              Admin Management
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Complete admin panel for video management, statistics, and bulk operations.
          </p>
        </div>
      </div>

      {/* Video Upload Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
              <VideoCameraIcon className="h-8 w-8 mr-3" />
              Video Upload & Management
            </h2>
            <button
              onClick={() => setShowUploadForm(!showUploadForm)}
              className="btn-primary flex items-center"
            >
              <UploadIcon className="h-5 w-5 mr-2" />
              {showUploadForm ? 'Hide Upload' : 'Show Upload Form'}
            </button>
          </div>
        </div>

        <div className="p-6">
          {showUploadForm && (
            <div className="mb-8">
              <VideoUploadForm
                videos={videos}
                onVideosChange={handleVideosChange}
                maxVideos={10}
                maxFileSize={100 * 1024 * 1024} // 100MB
                allowedTypes={['video/mp4', 'video/webm', 'video/ogg']}
              />
            </div>
          )}

          {/* Video Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayVideos.map((video) => (
              <div key={video.id} className="group">
                <VideoPreview
                  video={video}
                  showControls={true}
                  showInfo={true}
                  showActions={true}
                  onPlay={() => handleVideoSelect(video)}
                  className="w-full h-48"
                />
                <div className="mt-3">
                  <h3 className="font-medium text-gray-900 dark:text-white truncate">
                    {video.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                    {video.description}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      video.is_active 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {video.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {displayVideos.length === 0 && (
            <div className="text-center py-12">
              <VideoCameraIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No videos available
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Upload your first video to get started
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Video Player Modal */}
      {showPlayer && selectedVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {selectedVideo.title}
              </h3>
              <button
                onClick={() => setShowPlayer(false)}
                className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <VideoPlayer
                src={selectedVideo.video_url}
                title={selectedVideo.title}
                width="100%"
                height="500px"
                showDownload={true}
                showCaptions={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* API Endpoints Info */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Available API Endpoints
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Video Management</h4>
            <ul className="space-y-1 text-gray-600 dark:text-gray-400">
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">POST /api/video-management/upload</code> - Upload video</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/video-management/videos</code> - Get all videos</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/video-management/stats</code> - Get video statistics</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">PUT /api/video-management/bulk-update</code> - Bulk update videos</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">DELETE /api/video-management/videos/:id</code> - Delete video</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Video Playback</h4>
            <ul className="space-y-1 text-gray-600 dark:text-gray-400">
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/videos/course/:courseId</code> - Get course videos</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">GET /api/videos/:id</code> - Get single video</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">POST /api/videos/course/:courseId</code> - Create video</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">PUT /api/videos/:id</code> - Update video</li>
              <li><code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">DELETE /api/videos/:id</code> - Delete video</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoManagementDemo;
