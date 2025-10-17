import React, { useState } from 'react';
import VideoPlayer from './VideoPlayer';

const VideoPlayerTest = () => {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Sample captions data
  const sampleCaptions = [
    { start: 0, end: 5, text: "Welcome to our video player demo!" },
    { start: 5, end: 10, text: "This player supports many advanced features." },
    { start: 10, end: 15, text: "Try the keyboard shortcuts: Space, F, M, Arrow keys" },
    { start: 15, end: 20, text: "And number keys 1-5 for playback speed" }
  ];

  const handleTimeUpdate = (time) => {
    setCurrentTime(time);
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">Enhanced Video Player Demo</h1>
      
      {/* Features Overview */}
      <div className="mb-8 bg-gray-100 dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">🎯 Features Showcase</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div className="space-y-2">
            <h3 className="font-medium">Basic Controls</h3>
            <ul className="space-y-1 text-gray-600 dark:text-gray-300">
              <li>• Play/Pause (Space)</li>
              <li>• Volume control with mute</li>
              <li>• Fullscreen (F key)</li>
              <li>• Skip forward/backward</li>
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="font-medium">Advanced Features</h3>
            <ul className="space-y-1 text-gray-600 dark:text-gray-300">
              <li>• Playback speed control (1-5 keys)</li>
              <li>• Progress bar with seeking</li>
              <li>• Buffered progress indicator</li>
              <li>• Captions support (C key)</li>
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="font-medium">Mobile Responsive</h3>
            <ul className="space-y-1 text-gray-600 dark:text-gray-300">
              <li>• Touch controls</li>
              <li>• Responsive design</li>
              <li>• Auto-hide controls</li>
              <li>• Mobile-optimized UI</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Video Player */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Main Video Player</h2>
        <div className="bg-gray-900 rounded-lg overflow-hidden">
          <VideoPlayer 
            src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            title="Big Buck Bunny - Enhanced Player Demo"
            width="100%" 
            height="400px"
            showDownload={true}
            showCaptions={true}
            captions={sampleCaptions}
            onTimeUpdate={handleTimeUpdate}
            onPlay={handlePlay}
            onPause={handlePause}
            onEnded={handleEnded}
            className="w-full"
          />
        </div>
        
        {/* Player Status */}
        <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <h3 className="font-medium mb-2">Player Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Status:</span>
              <span className={`ml-2 font-medium ${isPlaying ? 'text-green-600' : 'text-gray-600'}`}>
                {isPlaying ? 'Playing' : 'Paused'}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Current Time:</span>
              <span className="ml-2 font-medium">{Math.floor(currentTime)}s</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Captions:</span>
              <span className="ml-2 font-medium">Enabled</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Download:</span>
              <span className="ml-2 font-medium">Available</span>
            </div>
          </div>
        </div>
      </div>

      {/* Responsive Test */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Responsive Design Test</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mobile Size */}
          <div>
            <h3 className="text-lg font-medium mb-2">Mobile Size (320px)</h3>
            <div className="bg-gray-900 rounded-lg overflow-hidden">
              <VideoPlayer 
                src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4"
                title="Mobile Test"
                width="320px" 
                height="180px"
                className="mx-auto"
              />
            </div>
          </div>
          
          {/* Tablet Size */}
          <div>
            <h3 className="text-lg font-medium mb-2">Tablet Size (600px)</h3>
            <div className="bg-gray-900 rounded-lg overflow-hidden">
              <VideoPlayer 
                src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                title="Tablet Test"
                width="600px" 
                height="337px"
                className="mx-auto"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Help */}
      <div className="mb-8 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">⌨️ Keyboard Shortcuts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-medium mb-2">Basic Controls</h3>
            <ul className="space-y-1">
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">Space</kbd> - Play/Pause</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">F</kbd> - Toggle Fullscreen</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">M</kbd> - Mute/Unmute</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">←</kbd> - Skip Back 10s</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">→</kbd> - Skip Forward 10s</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Advanced Controls</h3>
            <ul className="space-y-1">
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">C</kbd> - Toggle Captions</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">1</kbd> - 0.5x Speed</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">2</kbd> - 1x Speed</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">3</kbd> - 1.25x Speed</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">4</kbd> - 1.5x Speed</li>
              <li><kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">5</kbd> - 2x Speed</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayerTest;