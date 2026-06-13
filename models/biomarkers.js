"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Biomarkers extends Model {
    static associate(models) {
      Biomarkers.belongsTo(models.Units, {
        foreignKey: "unitId",
        as: "units",
      });

      Biomarkers.belongsToMany(models.BuildProducts, {
        through: "BiomarkerBuildProduct",
        foreignKey: "biomarkerId",
        otherKey: "buildProductId",
        as: "buildProducts",
      });

      Biomarkers.belongsToMany(models.TestPanel, {
        through: "TestPanelBiomarkers",
        foreignKey: "biomarkerId",
        otherKey: "testPanelId",
        as: "testPanels",
      });
    }
  }
  Biomarkers.init(
    {
      name: DataTypes.STRING(100),
      description: DataTypes.STRING(750),
      unitId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      male_desc: DataTypes.STRING,
      female_desc: DataTypes.STRING,
      deviation: DataTypes.STRING,
      test_Testosterone: DataTypes.STRING,
      specialist: DataTypes.STRING,
      recommendation: DataTypes.STRING,
      methods_Increase: DataTypes.STRING,
      methods_Decrease: DataTypes.STRING,
      references: DataTypes.STRING,
      children_Male_References: DataTypes.STRING,
      children_Female_References: DataTypes.STRING,
      children_Male_Optimal: DataTypes.STRING,
      children_Female_Optimal: DataTypes.STRING,
      adult_Male_References: DataTypes.STRING,
      adult_Female_References: DataTypes.STRING,
      adult_Male_Optimal: DataTypes.STRING,
      adult_Female_Optimal: DataTypes.STRING,
      elder_Male_References: DataTypes.STRING,
      elder_Female_References: DataTypes.STRING,
      elder_Male_Optimal: DataTypes.STRING,
      elder_Female_Optimal: DataTypes.STRING,
      long_descriptions: DataTypes.STRING,
      healthScore: DataTypes.BOOLEAN,
      heartScore: DataTypes.BOOLEAN,
      vitals: DataTypes.BOOLEAN,
      heartHealth: DataTypes.BOOLEAN,
      sleep: DataTypes.BOOLEAN,
      hormoneBalance: DataTypes.BOOLEAN,
      inflammation: DataTypes.BOOLEAN,
      metabolism: DataTypes.BOOLEAN,
      endurance: DataTypes.BOOLEAN,
      recovery: DataTypes.BOOLEAN,
      fitness: DataTypes.BOOLEAN,
      cognition: DataTypes.BOOLEAN,
    },
    {
      sequelize,
      modelName: "Biomarkers",
    }
  );
  return Biomarkers;
};
