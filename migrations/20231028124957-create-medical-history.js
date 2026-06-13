'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('MedicalHistories', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      DiagnosedDiseases: {
        type: Sequelize.STRING
      },
      FamilyDiseases: {
        type: Sequelize.STRING
      },
      SymptomsNervous: {
        type: Sequelize.STRING
      },
      HormonalSymptoms: {
        type: Sequelize.STRING
      },
      SufferedConditions: {
        type: Sequelize.STRING
      },
      Allergies: {
        type: Sequelize.STRING
      },
      Medications: {
        type: Sequelize.STRING
      },
      Distraction: {
        type: Sequelize.STRING
      },
      Anxious: {
        type: Sequelize.STRING
      },
      MenstrualStatus: {
        type: Sequelize.STRING
      },
      LastPeriod: {
        type: Sequelize.STRING
      },
      CycleTime: {
        type: Sequelize.STRING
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
    await queryInterface.dropTable('MedicalHistories');
  }
};