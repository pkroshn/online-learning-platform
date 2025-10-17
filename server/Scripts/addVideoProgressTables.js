const { sequelize } = require('../models');

async function addVideoProgressTables() {
  try {
    console.log('Adding video progress tracking database changes...');

    // Add columns one by one so duplicates don't break the script
    const addColumn = async (sql) => {
      try {
        await sequelize.query(sql);
      } catch (e) {
        if (e.original && e.original.code === 'ER_DUP_FIELDNAME') {
          console.log(`⚠️ Column already exists, skipping: ${sql}`);
        } else {
          throw e;
        }
      }
    };

    // Create video_progress table
    try {
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS video_progress (
          id INT PRIMARY KEY AUTO_INCREMENT,
          user_id INT NOT NULL,
          video_id INT NOT NULL,
          course_id INT NOT NULL,
          progress_percentage DECIMAL(5,2) DEFAULT 0.00,
          watched_duration INT DEFAULT 0,
          total_duration INT DEFAULT 0,
          is_completed BOOLEAN DEFAULT FALSE,
          last_watched_position INT DEFAULT 0,
          watch_count INT DEFAULT 1,
          first_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          last_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          completed_at TIMESTAMP NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
          FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
          UNIQUE KEY unique_user_video (user_id, video_id),
          INDEX idx_user_course (user_id, course_id),
          INDEX idx_video_progress (video_id, progress_percentage),
          INDEX idx_completion_status (is_completed, last_watched_at)
        )
      `);
      console.log('✅ Video progress table created successfully');
    } catch (e) {
      console.log('⚠️ Video progress table may already exist, skipping');
    }

    // Create course_progress table for overall course completion
    try {
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS course_progress (
          id INT PRIMARY KEY AUTO_INCREMENT,
          user_id INT NOT NULL,
          course_id INT NOT NULL,
          total_videos INT DEFAULT 0,
          completed_videos INT DEFAULT 0,
          total_duration INT DEFAULT 0,
          watched_duration INT DEFAULT 0,
          progress_percentage DECIMAL(5,2) DEFAULT 0.00,
          is_completed BOOLEAN DEFAULT FALSE,
          started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          last_accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          completed_at TIMESTAMP NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
          UNIQUE KEY unique_user_course (user_id, course_id),
          INDEX idx_user_progress (user_id, progress_percentage),
          INDEX idx_course_completion (course_id, is_completed)
        )
      `);
      console.log('✅ Course progress table created successfully');
    } catch (e) {
      console.log('⚠️ Course progress table may already exist, skipping');
    }

    // Add video progress tracking fields to enrollments table
    await addColumn(`ALTER TABLE enrollments ADD COLUMN video_progress JSON DEFAULT NULL`);
    await addColumn(`ALTER TABLE enrollments ADD COLUMN last_video_id INT DEFAULT NULL`);
    await addColumn(`ALTER TABLE enrollments ADD COLUMN last_watched_at TIMESTAMP NULL`);

    console.log('✅ Video progress tracking database updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database update failed:', error);
    process.exit(1);
  }
}

addVideoProgressTables();
