import React, { useState, useEffect } from 'react';
import VideoPlayer from './VideoPlayer';

const CourseVideoPlayer = ({ 
  courseId, 
  videoId, 
  onVideoComplete = null,
  onTimeUpdate = null,
  className = ""
}) => {
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [watchedTime, setWatchedTime] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Fetch video data
  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true);
        // This would typically fetch from your API
        // const response = await fetch(`/api/videos/${videoId}`);
        // const videoData = await response.json();
        
        // Mock data for demo
        const mockVideo = {
          id: videoId,
          title: "Introduction to React Hooks",
          description: "Learn the fundamentals of React Hooks in this comprehensive tutorial.",
          video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
          duration: 596,
          order: 1,
          course_id: courseId
        };
        
        setVideo(mockVideo);
        setError(null);
      } catch (err) {
        setError('Failed to load video');
        console.error('Error fetching video:', err);
      } finally {
        setLoading(false);
      }
    };

    if (videoId) {
      fetchVideo();
    }
  }, [videoId, courseId]);

  // Handle video completion
  const handleVideoEnded = () => {
    setIsCompleted(true);
    onVideoComplete && onVideoComplete(videoId);
  };

  // Handle time updates for progress tracking
  const handleTimeUpdate = (currentTime) => {
    setWatchedTime(currentTime);
    onTimeUpdate && onTimeUpdate(videoId, currentTime, video?.duration);
  };

  // Calculate progress percentage
  const progressPercentage = video ? (watchedTime / video.duration) * 100 : 0;

  if (loading) {
    return (
      <div className={`bg-gray-900 rounded-lg flex items-center justify-center ${className}`} style={{ height: '400px' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Loading video...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-gray-900 rounded-lg flex items-center justify-center ${className}`} style={{ height: '400px' }}>
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className={`bg-gray-900 rounded-lg flex items-center justify-center ${className}`} style={{ height: '400px' }}>
        <p className="text-white">Video not found</p>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Video Header */}
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          {video.title}
        </h2>
        <p className="text-gray-600 dark:text-gray-300 text-sm">
          {video.description}
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Progress: {Math.floor(progressPercentage)}%
          </span>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {isCompleted ? '✅ Completed' : '⏳ In Progress'}
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Video Player */}
      <div className="bg-gray-900 rounded-lg overflow-hidden">
        <VideoPlayer
          src={video.video_url}
          title={video.title}
          width="100%"
          height="400px"
          showDownload={true}
          showCaptions={true}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleVideoEnded}
          className="w-full"
        />
      </div>

      {/* Video Info */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
          <div className="font-medium text-gray-900 dark:text-white">Duration</div>
          <div className="text-gray-600 dark:text-gray-300">
            {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
          </div>
        </div>
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
          <div className="font-medium text-gray-900 dark:text-white">Watched</div>
          <div className="text-gray-600 dark:text-gray-300">
            {Math.floor(watchedTime / 60)}:{(Math.floor(watchedTime) % 60).toString().padStart(2, '0')}
          </div>
        </div>
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
          <div className="font-medium text-gray-900 dark:text-white">Status</div>
          <div className="text-gray-600 dark:text-gray-300">
            {isCompleted ? 'Completed' : 'In Progress'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseVideoPlayer;
