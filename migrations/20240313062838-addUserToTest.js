'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Remove existing column from MainProductTest
    await queryInterface.removeColumn('MainProductTest', 'practitionerId');
    
    // Add new column for Practitioner with model Users
    await queryInterface.addColumn('MainProductTest', 'practitionerId', {
      type: Sequelize.INTEGER,
      allowNull: true, // or false based on your requirements
      references: {
        model: 'Users', // Assuming your User model is named 'User'
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
    
    // Remove existing column from BuildProductTest
    await queryInterface.removeColumn('BuildProductTests', 'practitionerId');
    
    // Add new column for Practitioner with model Users
    await queryInterface.addColumn('BuildProductTests', 'practitionerId', {
      type: Sequelize.INTEGER,
      allowNull: true, // or false based on your requirements
      references: {
        model: 'Users', // Assuming your User model is named 'User'
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove new columns from MainProductTest and BuildProductTest
    await queryInterface.removeColumn('MainProductTest', 'practitionerId');
    await queryInterface.removeColumn('BuildProductTests', 'practitionerId');
    
    // Add back the old columns and foreign key constraints
    await queryInterface.addColumn('MainProductTest', 'practitionerId', {
      type: Sequelize.INTEGER,
      allowNull: true, // or false based on your requirements
      references: {
        model: 'Practitioners',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
    
    await queryInterface.addColumn('BuildProductTests', 'practitionerId', {
      type: Sequelize.INTEGER,
      allowNull: true, // or false based on your requirements
      references: {
        model: 'Practitioners',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  }
};
