"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Customer extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Customer.belongsTo(models.Roles, {
        foreignKey: "roleId",
        as: "role",
      });

      Customer.hasOne(models.BasicInformation,{
        foreignKey: "customerId",
        as: "customer"
      })

      Customer.hasMany(models.Order, {
        foreignKey: "customerId",
        as: "orders",
      });

      Customer.hasMany(models.SuggestedTest, {
        foreignKey: 'customerId',
        as: 'suggestedTests'
      });

      Customer.hasMany(models.Connection, {
        foreignKey: 'customerId',
        as: 'connections' // You can change this alias as per your requirement
      });
    }
  }
  Customer.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      firstName: DataTypes.STRING(100),
      lastName: DataTypes.STRING(100),
      email: DataTypes.STRING(100),
      password: DataTypes.STRING(400),
      gender: DataTypes.STRING(100),
      dob: DataTypes.DATE,
      state: DataTypes.STRING(100),
      city: DataTypes.STRING(100),
      address: DataTypes.STRING(200),
      zip: DataTypes.INTEGER,
      mobile: DataTypes.STRING(100),
      source: DataTypes.STRING(100),
      imagePath: DataTypes.STRING(500),
      receiveNotification: DataTypes.STRING(500),
      otp: DataTypes.INTEGER,
      isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, // You can set the default value as per your requirement
      },
      status: {
        type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
        defaultValue: "ACTIVE",
      },
      receiveNotifications: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      isDeleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      socketId: {
        type: DataTypes.STRING,
        allowNull: true,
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
      modelName: "Customer",
    }
  );
  return Customer;
};
