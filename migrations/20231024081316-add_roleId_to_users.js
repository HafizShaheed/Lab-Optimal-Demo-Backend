"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Customers", "roleId", {
      type: Sequelize.INTEGER,
      allowNull: true, // or false depending on your requirements
      references: {
        model: "Roles",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL", // or 'CASCADE' or 'SET DEFAULT' based on your requirements
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Customers", "roleId");
  },
};
