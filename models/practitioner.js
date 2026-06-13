"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Practitioner extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Practitioner.belongsTo(models.Roles, {
        foreignKey: "roleId",
        as: "role",
      });
      Practitioner.hasMany(models.SuggestedTest, {
        foreignKey: 'customerId',
        as: 'suggestedTests'
      });
      
    }
  }
  Practitioner.init(
    {
      firstName: DataTypes.STRING(100),
      lastName: DataTypes.STRING(100),
      password: DataTypes.STRING(250),
      ahrpa: DataTypes.STRING(50),
      clinicalName: DataTypes.STRING(150),
      email: DataTypes.STRING(100),
      emergencyNumber: DataTypes.STRING(50),
      postalAddress1: DataTypes.STRING(200),
      address2: DataTypes.STRING(200),
      receiveNotification: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      state: DataTypes.STRING(100),
      city: DataTypes.STRING(100),
      otp: DataTypes.INTEGER,
      zip: DataTypes.INTEGER,
      source: DataTypes.STRING(100),
      isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, // Set the default value as per your requirement
      },
      status: {
        type: DataTypes.ENUM(
          "PENDING",
          "APPROVED",
          "DECLINED",
          "TRASH",
          "ACTIVE",
          "INACTIVE"
        ),
        defaultValue: "PENDING",
      },
      isDeleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      roleId: {
        type: DataTypes.INTEGER,
        references: {
          model: "Roles",
          key: "id",
        },
      },
    },
    {
      sequelize,
      modelName: "Practitioner",
    }
  );
  return Practitioner;
};
