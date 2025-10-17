const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');
const path = require('path');
const fs = require('fs');

ffmpeg.setFfmpegPath(ffmpegPath);

/**
 * Process uploaded video: extract duration and optionally create thumbnail
 * @param {string} filePath - path to uploaded video
 * @param {string} uploadDir - directory to save thumbnails
 * @returns {Promise<{duration: number, thumbnail: string|null}>}
 */
const processVideo = (filePath, uploadDir) => {
  return new Promise((resolve, reject) => {
    try {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) return reject(err);

        const duration = Math.floor(metadata.format.duration); // in seconds

        // Generate thumbnail
        const thumbnailPath = path.join(uploadDir, `${Date.now()}-thumb.png`);
        ffmpeg(filePath)
          .screenshots({
            timestamps: ['10%'], // take screenshot at 10% of video
            filename: path.basename(thumbnailPath),
            folder: uploadDir,
            size: '320x240'
          })
          .on('end', () => resolve({ duration, thumbnail: `/uploads/videos/${path.basename(thumbnailPath)}` }))
          .on('error', (error) => reject(error));
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { processVideo };
