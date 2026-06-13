"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class TestPanel extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      TestPanel.belongsToMany(models.Biomarkers, {
        through: "TestPanelBiomarkers",
        foreignKey: "testPanelId",
        otherKey: "biomarkerId",
        as: "biomarkers",
      });

      TestPanel.belongsTo(models.MainProducts, {
        foreignKey: "mainProductId",
        as: "mainProduct",
      });
    }
  }
  TestPanel.init(
    {
      name: DataTypes.STRING(100),
      description: DataTypes.STRING(750),
    },
    {
      sequelize,
      modelName: "TestPanel",
    }
  );
  return TestPanel;
};
