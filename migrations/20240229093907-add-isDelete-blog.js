'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('BlogPosts', 'isDeleted', { type: Sequelize.BOOLEAN, defaultValue: false});
    await queryInterface.addColumn('BlogPosts', 'authorDescription', { type: Sequelize.TEXT('long')});

    await queryInterface.createTable('BlogBiomarkers', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      blogId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'BlogPosts',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      biomarkerId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Biomarkers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('BlogPosts', 'isDeleted');
    await queryInterface.removeColumn('BlogPosts', 'authorDescription');

    
    await queryInterface.dropTable('BlogBiomarkers');
  }
};
