const { sequelize } = require('../models');

async function addVideoTables() {
  try {
    console.log('Adding video-related database changes...');

    // Add columns one by one so duplicates don’t break the script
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

    await addColumn(`ALTER TABLE courses ADD COLUMN total_duration INT DEFAULT 0`);
    await addColumn(`ALTER TABLE courses ADD COLUMN video_count INT DEFAULT 0`);
    await addColumn(`ALTER TABLE courses ADD COLUMN thumbnail VARCHAR(500)`);
    await addColumn(`ALTER TABLE courses ADD COLUMN preview_video_url VARCHAR(500)`);

    // Create videos table (if it doesn’t exist)
    try {
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS videos (
          id INT PRIMARY KEY AUTO_INCREMENT,
          course_id INT NOT NULL,
          title VARCHAR(255) NOT NULL,
          description TEXT,
          video_url VARCHAR(500),
          duration INT DEFAULT 0,
          \`order\` INT DEFAULT 0,
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
        )
      `);
    } catch (e) {
      console.log('⚠️ Videos table may already exist, skipping');
    }

    console.log('✅ Database updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database update failed:', error);
    process.exit(1);
  }
}

addVideoTables();
