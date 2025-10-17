import React, { useState, useRef } from 'react';
import { Upload, X, Play, Pause, Eye, Trash2, Edit3, Plus } from 'lucide-react';
import VideoPlayer from '../VideoPlayer/VideoPlayer';

const VideoUploadForm = ({ 
  videos = [], 
  onVideosChange, 
  maxVideos = 10,
  maxFileSize = 100 * 1024 * 1024, // 100MB
  allowedTypes = ['video/mp4', 'video/webm', 'video/ogg'],
  className = ""
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [editingVideo, setEditingVideo] = useState(null);
  const fileInputRef = useRef(null);

  // Handle file upload
  const handleFileUpload = async (files) => {
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      if (!allowedTypes.includes(file.type)) {
        alert(`File ${file.name} is not a supported video format`);
        return false;
      }
      if (file.size > maxFileSize) {
        alert(`File ${file.name} is too large. Maximum size is ${maxFileSize / (1024 * 1024)}MB`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        const videoData = await uploadVideoFile(file, i, validFiles.length);
        
        if (videoData) {
          const newVideo = {
            id: Date.now() + i,
            title: file.name.replace(/\.[^/.]+$/, ""),
            description: "",
            video_url: videoData.url,
            duration: videoData.duration || 0,
            order: videos.length + i + 1,
            is_active: true,
            file: file,
            thumbnail: videoData.thumbnail || ""
          };
          
          onVideosChange([...videos, newVideo]);
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading videos. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Mock video upload function (replace with actual API call)
  const uploadVideoFile = async (file, index, total) => {
    return new Promise((resolve) => {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const newProgress = prev + (100 / (total * 10));
          if (newProgress >= ((index + 1) / total) * 100) {
            clearInterval(progressInterval);
            return ((index + 1) / total) * 100;
          }
          return newProgress;
        });
      }, 100);

      // Simulate API call
      setTimeout(() => {
        clearInterval(progressInterval);
        const url = URL.createObjectURL(file);
        resolve({
          url,
          duration: Math.floor(Math.random() * 600) + 60, // Random duration 1-10 minutes
          thumbnail: ""
        });
      }, 2000);
    });
  };

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  // Handle file input change
  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files);
    }
  };

  // Update video
  const updateVideo = (videoId, updates) => {
    const updatedVideos = videos.map(video => 
      video.id === videoId ? { ...video, ...updates } : video
    );
    onVideosChange(updatedVideos);
    setEditingVideo(null);
  };

  // Delete video
  const deleteVideo = (videoId) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      const updatedVideos = videos.filter(video => video.id !== videoId);
      onVideosChange(updatedVideos);
    }
  };

  // Reorder videos
  const reorderVideos = (fromIndex, toIndex) => {
    const updatedVideos = [...videos];
    const [movedVideo] = updatedVideos.splice(fromIndex, 1);
    updatedVideos.splice(toIndex, 0, movedVideo);
    
    // Update order numbers
    const reorderedVideos = updatedVideos.map((video, index) => ({
      ...video,
      order: index + 1
    }));
    
    onVideosChange(reorderedVideos);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={allowedTypes.join(',')}
          onChange={handleFileInputChange}
          className="hidden"
        />
        
        <div className="space-y-4">
          <Upload className="w-12 h-12 mx-auto text-gray-400" />
          <div>
            <p className="text-lg font-medium text-gray-900 dark:text-white">
              Drop video files here or click to upload
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Supports MP4, WebM, OGG up to {maxFileSize / (1024 * 1024)}MB
            </p>
          </div>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || videos.length >= maxVideos}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {uploading ? 'Uploading...' : 'Choose Files'}
          </button>
          
          {videos.length >= maxVideos && (
            <p className="text-sm text-red-500">
              Maximum {maxVideos} videos allowed
            </p>
          )}
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="absolute inset-0 bg-white dark:bg-gray-800 bg-opacity-90 flex items-center justify-center">
            <div className="w-64">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>Uploading...</span>
                <span>{Math.round(uploadProgress)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Video List */}
      {videos.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Course Videos ({videos.length})
          </h3>
          
          <div className="space-y-3">
            {videos
              .sort((a, b) => a.order - b.order)
              .map((video, index) => (
                <div
                  key={video.id}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-start space-x-4">
                    {/* Video Thumbnail/Preview */}
                    <div className="flex-shrink-0 w-32 h-20 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                      {video.thumbnail ? (
                        <img 
                          src={video.thumbnail} 
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Video Info */}
                    <div className="flex-1 min-w-0">
                      {editingVideo === video.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={video.title}
                            onChange={(e) => updateVideo(video.id, { title: e.target.value })}
                            className="w-full px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Video title"
                          />
                          <textarea
                            value={video.description}
                            onChange={(e) => updateVideo(video.id, { description: e.target.value })}
                            className="w-full px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Video description"
                            rows={2}
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setEditingVideo(null)}
                              className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => setEditingVideo(null)}
                              className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {video.title}
                          </h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            {video.description || 'No description'}
                          </p>
                          <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                            <span>Duration: {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}</span>
                            <span>Order: {video.order}</span>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              video.is_active 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                              {video.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Video Actions */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setPreviewVideo(video)}
                        className="p-2 text-gray-500 hover:text-blue-500 transition-colors"
                        title="Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingVideo(video.id)}
                        className="p-2 text-gray-500 hover:text-yellow-500 transition-colors"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteVideo(video.id)}
                        className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Video Preview Modal */}
      {previewVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {previewVideo.title}
              </h3>
              <button
                onClick={() => setPreviewVideo(null)}
                className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <VideoPlayer
                src={previewVideo.video_url}
                title={previewVideo.title}
                width="100%"
                height="400px"
                showDownload={true}
                showCaptions={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoUploadForm;
