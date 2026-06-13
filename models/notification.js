"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Notification extends Model {
    static associate(models) {

    }
  }

  Notification.init(
    {
      activity: DataTypes.STRING(255),
      practitionerEmail: {
        type: DataTypes.STRING(500),
      },
      isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, // Set the default value to false
      },
    },
    {
      sequelize,
      modelName: "Notification",
    }
  );

  return Notification;
};
