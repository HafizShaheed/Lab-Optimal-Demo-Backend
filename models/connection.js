'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Connection extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations here
      Connection.belongsTo(models.Practitioner, {
        foreignKey: 'practitionerId',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
      Connection.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  }
  Connection.init({
    status: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    isRead: {
      type: DataTypes.BOOLEAN
    }
  }, {
    sequelize,
    modelName: 'Connection',
  });
  return Connection;
};
