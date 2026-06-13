'use strict';
/** @type {import('sequelize').Sequelize} */
const Sequelize = require('sequelize');

module.exports = {
  /**
   * @param {import('sequelize').QueryInterface} queryInterface
   */
  up: async (queryInterface, _) => {
    // Create Recommendations table
    await queryInterface.createTable('Recommendations', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      title: {
        type: Sequelize.STRING(500)
      },
      description: {
        type: Sequelize.TEXT('Long')
      },
      implementation: {
        type: Sequelize.TEXT('Long')
      },
      title1: {
        type: Sequelize.TEXT('Long')
      },
      link1: {
        type: Sequelize.TEXT('Long')
      },
      title2: {
        type: Sequelize.TEXT('Long')
      },
      link2: {
        type: Sequelize.TEXT('Long')
      },
      title3: {
        type: Sequelize.TEXT('Long')
      },
      link3: {
        type: Sequelize.TEXT('Long')
      },
      title4: {
        type: Sequelize.TEXT('Long')
      },
      link4: {
        type: Sequelize.TEXT('Long')
      },
      title5: {
        type: Sequelize.TEXT('Long')
      },
      link5: {
        type: Sequelize.TEXT('Long')
      },
      imgPath: {
        type: Sequelize.STRING(1000)
      },
      isDelete: {
        type: Sequelize.BOOLEAN
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Create recommendationsbiomarkers table
    await queryInterface.createTable('recommendationsbiomarkers', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      recommendationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Recommendations',
          key: 'id'
        }
      },
      biomarkerId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        // Assuming this references the Biomarkers table, replace 'Biomarkers' with the actual table name if it's different
        references: {
          model: 'Biomarkers', // Replace 'Biomarkers' with the actual table name
          key: 'id'
        }
      },
      status: {
        type: Sequelize.STRING(100) // You can adjust the length if needed
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  /**
   * @param {import('sequelize').QueryInterface} queryInterface
   */
  down: async (queryInterface, _) => {
    // Drop recommendationsbiomarkers table
    await queryInterface.dropTable('recommendationsbiomarkers');
    // Drop Recommendations table
    await queryInterface.dropTable('Recommendations');
  }
};
