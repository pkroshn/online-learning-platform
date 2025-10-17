'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Videos', {
      id: { 
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      course_id: { 
        type: Sequelize.INTEGER, 
        allowNull: false,
        references: { model: 'courses', key: 'id' },
        onDelete: 'CASCADE'
      },
      title: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.TEXT },
      original_filename: Sequelize.STRING,
      storage_provider: { type: Sequelize.STRING, defaultValue: 'local' },
      file_key: Sequelize.STRING,
      file_url: Sequelize.STRING,
      transcoded: Sequelize.JSON,
      thumbnail: Sequelize.JSON,
      duration: Sequelize.FLOAT,
      size: Sequelize.BIGINT,
      mime_type: Sequelize.STRING,
      processed: { type: Sequelize.BOOLEAN, defaultValue: false },
      upload_by: { 
        type: Sequelize.INTEGER, 
        allowNull: true,
        references: { model: 'users', key: 'id' }
      },
      created_at: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updated_at: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Videos');
  }
};
