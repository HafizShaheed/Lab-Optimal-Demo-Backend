"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class TestType extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      TestType.hasMany(models.MainProducts, {
        foreignKey: "testTypeId",
        as: "mainProducts",
      });
    }
  }
  TestType.init(
    {
      testType: DataTypes.STRING(100),
      description: DataTypes.STRING(750),
    },
    {
      sequelize,
      modelName: "TestType",
    }
  );
  return TestType;
};
