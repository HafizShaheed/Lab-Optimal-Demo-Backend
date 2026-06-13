// models/medicalHistory.js

"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class MedicalHistory extends Model {
    static associate(models) {
      MedicalHistory.belongsTo(models.Customer, {
        foreignKey: "customerId",
        as: "customer",
      });
    }
  }

  MedicalHistory.init(
    {
      DiagnosedDiseases: DataTypes.STRING,
      FamilyDiseases: DataTypes.STRING,
      SymptomsNervous: DataTypes.STRING,
      HormonalSymptoms: DataTypes.STRING,
      SufferedConditions: DataTypes.STRING,
      Allergies: DataTypes.STRING,
      Medications: DataTypes.STRING,
      Distraction: DataTypes.STRING,
      Anxious: DataTypes.STRING,
      MenstrualStatus: DataTypes.STRING,
      LastPeriod: DataTypes.STRING,
      CycleTime: DataTypes.STRING,
      mensturalRegularity: DataTypes.STRING,
      completedPercentage: DataTypes.FLOAT,
      customerId: {
        type: DataTypes.INTEGER,
        references: {
          model: "Customers",
          key: "id",
        },
      },
    },
    {
      sequelize,
      modelName: "MedicalHistory",
    }
  );

  return MedicalHistory;
};
