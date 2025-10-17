import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  RotateCcw, 
  Settings, 
  SkipBack, 
  SkipForward,
  Minimize,
  Download,
  MessageSquare // Changed from Captions to MessageSquare
} from 'lucide-react';

const VideoPlayer = ({ 
  src = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  poster = "",
  width = "100%",
  height = "auto",
  title = "",
  onTimeUpdate = null,
  onEnded = null,
  onPlay = null,
  onPause = null,
  showDownload = false,
  captions = [],
  className = ""
}) => {
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const volumeRef = useRef(null);
  const containerRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [buffered, setBuffered] = useState(0);
  const [showCaptions, setShowCaptions] = useState(false);
  const [currentCaption, setCurrentCaption] = useState('');

  // Format time in MM:SS format
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Toggle play/pause
  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        onPause && onPause();
      } else {
        videoRef.current.play();
        onPlay && onPlay();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Change playback rate
  const changePlaybackRate = (rate) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  };

  // Handle download
  const handleDownload = () => {
    if (src) {
      const link = document.createElement('a');
      link.href = src;
      link.download = title || 'video';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Handle caption display
  const updateCaptions = (time) => {
    if (captions.length > 0) {
      const caption = captions.find(c => time >= c.start && time <= c.end);
      setCurrentCaption(caption ? caption.text : '');
    }
  };

  // Handle progress bar click and drag
  const handleProgressClick = (e) => {
    if (progressRef.current && videoRef.current && !isDragging) {
      const rect = progressRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newTime = (clickX / rect.width) * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  // Handle progress bar drag
  const handleProgressMouseDown = (e) => {
    setIsDragging(true);
    const handleMouseMove = (e) => {
      if (progressRef.current && videoRef.current) {
        const rect = progressRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const newTime = (clickX / rect.width) * duration;
        setCurrentTime(newTime);
      }
    };
    const handleMouseUp = () => {
      if (videoRef.current) {
        videoRef.current.currentTime = currentTime;
      }
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Handle volume change
  const handleVolumeChange = (e) => {
    if (volumeRef.current && videoRef.current) {
      const rect = volumeRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newVolume = Math.max(0, Math.min(1, clickX / rect.width));
      setVolume(newVolume);
      videoRef.current.volume = newVolume;
      setIsMuted(newVolume === 0);
    }
  };

  // Toggle mute
  const toggleMute = () => {
    if (videoRef.current) {
      if (isMuted) {
        videoRef.current.volume = volume;
        setIsMuted(false);
      } else {
        videoRef.current.volume = 0;
        setIsMuted(true);
      }
    }
  };

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Skip forward/backward
  const skipTime = (seconds) => {
    if (videoRef.current) {
      const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  // Handle video events
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
      setIsLoading(false);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      updateCaptions(video.currentTime);
      onTimeUpdate && onTimeUpdate(video.currentTime);
      
      // Update buffered progress
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        setBuffered((bufferedEnd / video.duration) * 100);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      onEnded && onEnded();
    };

    const handleLoadStart = () => {
      setIsLoading(true);
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('canplay', handleCanPlay);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, []);

  // Handle fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Auto-hide controls
  useEffect(() => {
    let timer;
    const resetTimer = () => {
      setShowControls(true);
      clearTimeout(timer);
      if (isPlaying) {
        timer = setTimeout(() => setShowControls(false), 3000);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', resetTimer);
      container.addEventListener('mouseenter', resetTimer);
      container.addEventListener('mouseleave', () => {
        if (isPlaying) {
          timer = setTimeout(() => setShowControls(false), 1000);
        }
      });
    }

    return () => {
      clearTimeout(timer);
      if (container) {
        container.removeEventListener('mousemove', resetTimer);
        container.removeEventListener('mouseenter', resetTimer);
        container.removeEventListener('mouseleave', () => {});
      }
    };
  }, [isPlaying]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.target === document.body) {
        switch (e.code) {
          case 'Space':
            e.preventDefault();
            togglePlayPause();
            break;
          case 'KeyF':
            e.preventDefault();
            toggleFullscreen();
            break;
          case 'KeyM':
            e.preventDefault();
            toggleMute();
            break;
          case 'ArrowLeft':
            e.preventDefault();
            skipTime(-10);
            break;
          case 'ArrowRight':
            e.preventDefault();
            skipTime(10);
            break;
          case 'KeyC':
            e.preventDefault();
            setShowCaptions(!showCaptions);
            break;
          case 'Digit1':
            changePlaybackRate(0.5);
            break;
          case 'Digit2':
            changePlaybackRate(1);
            break;
          case 'Digit3':
            changePlaybackRate(1.25);
            break;
          case 'Digit4':
            changePlaybackRate(1.5);
            break;
          case 'Digit5':
            changePlaybackRate(2);
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [currentTime, duration, showCaptions]);

  return (
    <div 
      ref={containerRef}
      className={`relative bg-black rounded-lg overflow-hidden shadow-2xl ${isFullscreen ? 'w-screen h-screen' : ''} ${className}`}
      style={{ width, height }}
      onDoubleClick={toggleFullscreen}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        src={src}
        poster={poster}
        onClick={togglePlayPause}
        preload="metadata"
        playsInline
        webkit-playsinline="true"
      />

      {/* Video Title */}
      {title && (
        <div className="absolute top-4 left-4 right-4 z-10">
          <h3 className="text-white text-lg font-semibold bg-black bg-opacity-50 px-3 py-1 rounded backdrop-blur-sm">
            {title}
          </h3>
        </div>
      )}

      {/* Captions */}
      {showCaptions && currentCaption && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-black bg-opacity-75 text-white px-4 py-2 rounded text-center max-w-md">
            {currentCaption}
          </div>
        </div>
      )}

      {/* Loading Spinner */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      )}

      {/* Central Play Button */}
      {!isPlaying && !isLoading && (
        <div 
          className="absolute inset-0 flex items-center justify-center cursor-pointer group"
          onClick={togglePlayPause}
        >
          <div className="bg-white bg-opacity-20 rounded-full p-6 group-hover:bg-opacity-30 transition-all duration-200 backdrop-blur-sm">
            <Play className="w-12 h-12 text-white ml-1" />
          </div>
        </div>
      )}

      {/* Controls */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Progress Bar */}
        <div className="mb-4">
          <div 
            ref={progressRef}
            className="w-full h-2 bg-gray-600 rounded-full cursor-pointer hover:h-3 transition-all duration-200 relative"
            onClick={handleProgressClick}
            onMouseDown={handleProgressMouseDown}
          >
            {/* Buffered progress */}
            <div 
              className="absolute h-full bg-gray-500 rounded-full"
              style={{ width: `${buffered}%` }}
            />
            {/* Current progress */}
            <div 
              className="h-full bg-red-500 rounded-full relative z-10"
              style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
            >
              <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 rounded-full opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
            </div>
          </div>
          <div className="flex justify-between text-white text-sm mt-1">
            <span>{formatTime(currentTime)}</span>
            <span className="text-gray-300">
              {playbackRate !== 1 && `${playbackRate}x`}
            </span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Play/Pause */}
            <button 
              onClick={togglePlayPause}
              className="text-white hover:text-red-500 transition-colors duration-200 p-2"
            >
              {isPlaying ? <Pause className="w-5 h-5 sm:w-6 sm:h-6" /> : <Play className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>

            {/* Skip Backward */}
            <button 
              onClick={() => skipTime(-10)}
              className="text-white hover:text-red-500 transition-colors duration-200 p-2 hidden sm:block"
            >
              <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Skip Forward */}
            <button 
              onClick={() => skipTime(10)}
              className="text-white hover:text-red-500 transition-colors duration-200 p-2 hidden sm:block"
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Volume Controls */}
            <div className="flex items-center space-x-2 group">
              <button 
                onClick={toggleMute}
                className="text-white hover:text-red-500 transition-colors duration-200 p-2"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
              <div 
                ref={volumeRef}
                className="w-16 sm:w-20 h-1 bg-gray-600 rounded-full cursor-pointer group-hover:h-2 transition-all duration-200 hidden md:block"
                onClick={handleVolumeChange}
              >
                <div 
                  className="h-full bg-white rounded-full"
                  style={{ width: `${isMuted ? 0 : volume * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Captions - Fixed the logic here */}
            {captions.length > 0 && (
              <button 
                onClick={() => setShowCaptions(!showCaptions)}
                className={`text-white hover:text-red-500 transition-colors duration-200 p-2 ${showCaptions ? 'text-red-500' : ''}`}
              >
                <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            {/* Settings */}
            <div className="relative">
              <button 
                onClick={() => setShowSettings(!showSettings)}
                className="text-white hover:text-red-500 transition-colors duration-200 p-2"
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              
              {/* Settings Menu */}
              {showSettings && (
                <div className="absolute bottom-full right-0 mb-2 bg-black bg-opacity-90 rounded-lg p-3 min-w-48">
                  <div className="space-y-2">
                    <div className="text-white text-sm font-medium mb-2">Playback Speed</div>
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map(rate => (
                      <button
                        key={rate}
                        onClick={() => changePlaybackRate(rate)}
                        className={`w-full text-left px-2 py-1 rounded text-sm transition-colors ${
                          playbackRate === rate 
                            ? 'bg-red-500 text-white' 
                            : 'text-gray-300 hover:bg-gray-700'
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Download */}
            {showDownload && (
              <button 
                onClick={handleDownload}
                className="text-white hover:text-red-500 transition-colors duration-200 p-2"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            {/* Fullscreen */}
            <button 
              onClick={toggleFullscreen}
              className="text-white hover:text-red-500 transition-colors duration-200 p-2"
            >
              {isFullscreen ? <Minimize className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Touch Controls */}
      <div className="md:hidden">
        {/* Left side - Skip backward */}
        <div 
          className="absolute left-0 top-0 w-1/3 h-full flex items-center justify-center"
          onDoubleClick={() => skipTime(-10)}
        >
          <div className="bg-black bg-opacity-50 rounded-full p-3 opacity-0 transition-opacity duration-200">
            <SkipBack className="w-6 h-6 text-white" />
          </div>
        </div>
        {/* Right side - Skip forward */}
        <div 
          className="absolute right-0 top-0 w-1/3 h-full flex items-center justify-center"
          onDoubleClick={() => skipTime(10)}
        >
          <div className="bg-black bg-opacity-50 rounded-full p-3 opacity-0 transition-opacity duration-200">
            <SkipForward className="w-6 h-6 text-white" />
          </div>
        </div>
        {/* Center - Play/Pause */}
        <div 
          className="absolute left-1/3 top-0 w-1/3 h-full flex items-center justify-center"
          onClick={togglePlayPause}
        >
          {!isPlaying && (
            <div className="bg-black bg-opacity-50 rounded-full p-4">
              <Play className="w-8 h-8 text-white ml-1" />
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close settings */}
      {showSettings && (
        <div 
          className="fixed inset-0 z-10"
          onClick={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};

export default VideoPlayer;