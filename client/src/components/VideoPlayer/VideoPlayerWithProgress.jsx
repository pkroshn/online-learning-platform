import React, { useState, useRef, useEffect } from 'react';
import VideoPlayer from './VideoPlayer';
import VideoProgressTracker from '../VideoProgress/VideoProgressTracker';
import { Play, Pause, Volume2, VolumeX, Maximize, Settings, SkipBack, SkipForward, Minimize, Download, Captions } from 'lucide-react';

const VideoPlayerWithProgress = ({
  videoId,
  courseId,
  src,
  title,
  poster,
  width = "100%",
  height = "400px",
  showDownload = true,
  showCaptions = true,
  captions = [],
  onTimeUpdate,
  onPlay,
  onPause,
  onEnded,
  className = ""
}) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showProgressTracker, setShowProgressTracker] = useState(false);
  const [progressData, setProgressData] = useState(null);
  const videoRef = useRef(null);

  // Handle time update with progress tracking
  const handleTimeUpdate = (time) => {
    setCurrentTime(time);
    if (onTimeUpdate) {
      onTimeUpdate(time);
    }
  };

  // Handle play with progress tracking
  const handlePlay = () => {
    setIsPlaying(true);
    if (onPlay) {
      onPlay();
    }
  };

  // Handle pause with progress tracking
  const handlePause = () => {
    setIsPlaying(false);
    if (onPause) {
      onPause();
    }
  };

  // Handle video end with progress tracking
  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (onEnded) {
      onEnded();
    }
  };

  // Handle progress update from tracker
  const handleProgressUpdate = (progress) => {
    setProgressData(progress);
  };

  // Handle video completion
  const handleVideoComplete = (progress) => {
    console.log('Video completed:', progress);
    // You can add additional completion logic here
  };

  // Resume video from last position
  const resumeFromLastPosition = () => {
    if (progressData && progressData.lastWatchedPosition > 0 && videoRef.current) {
      videoRef.current.currentTime = progressData.lastWatchedPosition;
    }
  };

  // Format time in MM:SS format
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Main Video Player */}
      <div className="relative">
        <VideoPlayer
          ref={videoRef}
          src={src}
          title={title}
          poster={poster}
          width={width}
          height={height}
          showDownload={showDownload}
          showCaptions={showCaptions}
          captions={captions}
          onTimeUpdate={handleTimeUpdate}
          onPlay={handlePlay}
          onPause={handlePause}
          onEnded={handleEnded}
          className="w-full"
        />
        
        {/* Resume Button Overlay */}
        {progressData && progressData.lastWatchedPosition > 0 && !isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <button
              onClick={resumeFromLastPosition}
              className="bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-900 px-6 py-3 rounded-lg font-medium flex items-center space-x-2 transition-all duration-200"
            >
              <Play className="h-5 w-5" />
              <span>Resume from {formatTime(progressData.lastWatchedPosition)}</span>
            </button>
          </div>
        )}
      </div>

      {/* Progress Tracker */}
      {videoId && courseId && (
        <VideoProgressTracker
          videoId={videoId}
          courseId={courseId}
          videoDuration={duration}
          onProgressUpdate={handleProgressUpdate}
          onVideoComplete={handleVideoComplete}
        />
      )}

      {/* Progress Toggle Button */}
      {videoId && courseId && (
        <div className="flex justify-center">
          <button
            onClick={() => setShowProgressTracker(!showProgressTracker)}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200 flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>{showProgressTracker ? 'Hide' : 'Show'} Progress Details</span>
          </button>
        </div>
      )}

      {/* Video Info */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Duration: {formatTime(duration)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Current Time
            </p>
            <p className="text-lg font-mono text-gray-900 dark:text-white">
              {formatTime(currentTime)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayerWithProgress;
