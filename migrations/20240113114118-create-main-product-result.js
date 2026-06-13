'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('MainProductResults', {
      MainProductResultID: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      MainProductTestID: {  // Add this line for the foreign key reference
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'MainProductTest',  // Use the exact table name
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      OrderID: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Orders',
          key: 'id'
        }
      },
      ProductID: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'MainProducts',
          key: 'id'
        }
      },
      TestPanelID: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'TestPanels',
          key: 'id'
        }
      },
      BiomarkerID: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Biomarkers',
          key: 'id'
        }
      },
      Result: {
        type: Sequelize.FLOAT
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
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('MainProductResults');
  }
};
