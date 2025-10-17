import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Clock, Eye, Download } from 'lucide-react';
import VideoPlayer from '../VideoPlayer/VideoPlayer';

const VideoPreview = ({
  video,
  showControls = true,
  showInfo = true,
  showActions = true,
  onPlay,
  onPause,
  onComplete,
  className = "",
  thumbnail = null,
  autoPlay = false,
  muted = true,
  loop = false
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const videoRef = useRef(null);

  // Format time in MM:SS format
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Handle play/pause
  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      onPause && onPause(video);
    } else {
      setIsPlaying(true);
      onPlay && onPlay(video);
    }
  };

  // Handle time update
  const handleTimeUpdate = (time) => {
    setCurrentTime(time);
  };

  // Handle video end
  const handleVideoEnd = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    onComplete && onComplete(video);
  };

  // Handle video loaded
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  // Auto-play effect
  useEffect(() => {
    if (autoPlay && videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  }, [autoPlay]);

  if (!video) {
    return (
      <div className={`bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center ${className}`} style={{ height: '200px' }}>
        <div className="text-center text-gray-500 dark:text-gray-400">
          <Play className="w-8 h-8 mx-auto mb-2" />
          <p>No video selected</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div 
        className={`relative bg-black rounded-lg overflow-hidden group ${className}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          src={video.video_url}
          poster={thumbnail || video.thumbnail}
          muted={muted}
          loop={loop}
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={() => handleTimeUpdate(videoRef.current?.currentTime || 0)}
          onEnded={handleVideoEnd}
          onClick={handlePlayPause}
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300" />

        {/* Play Button */}
        {!isPlaying && (
          <div 
            className="absolute inset-0 flex items-center justify-center cursor-pointer"
            onClick={handlePlayPause}
          >
            <div className="bg-white bg-opacity-20 rounded-full p-4 group-hover:bg-opacity-30 transition-all duration-200 backdrop-blur-sm">
              <Play className="w-8 h-8 text-white ml-1" />
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {showControls && duration > 0 && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black to-transparent p-3">
            <div className="w-full h-1 bg-gray-600 rounded-full mb-2">
              <div 
                className="h-full bg-red-500 rounded-full transition-all duration-200"
                style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
              />
            </div>
            <div className="flex justify-between text-white text-xs">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        )}

        {/* Video Info Overlay */}
        {showInfo && (isHovered || !isPlaying) && (
          <div className="absolute top-0 left-0 right-0 p-4">
            <div className="bg-black bg-opacity-50 rounded-lg p-3 backdrop-blur-sm">
              <h3 className="text-white font-medium text-sm truncate">
                {video.title}
              </h3>
              {video.description && (
                <p className="text-gray-300 text-xs mt-1 line-clamp-2">
                  {video.description}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {showActions && isHovered && (
          <div className="absolute top-4 right-4 flex space-x-2">
            <button
              onClick={() => setShowFullPreview(true)}
              className="p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-all duration-200"
              title="Full Preview"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const link = document.createElement('a');
                link.href = video.video_url;
                link.download = video.title;
                link.click();
              }}
              className="p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-all duration-200"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Duration Badge */}
        {duration > 0 && (
          <div className="absolute bottom-4 right-4">
            <div className="bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        )}

        {/* Status Indicator */}
        <div className="absolute top-4 left-4">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            video.is_active 
              ? 'bg-green-500 text-white' 
              : 'bg-red-500 text-white'
          }`}>
            {video.is_active ? 'Active' : 'Inactive'}
          </div>
        </div>
      </div>

      {/* Full Preview Modal */}
      {showFullPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {video.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {video.description}
                </p>
              </div>
              <button
                onClick={() => setShowFullPreview(false)}
                className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <Maximize className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <VideoPlayer
                src={video.video_url}
                title={video.title}
                width="100%"
                height="500px"
                showDownload={true}
                showCaptions={true}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={handleVideoEnd}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VideoPreview;
