"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Modify the column definition as needed
    await queryInterface.changeColumn("Users", "roleId", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "Roles",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
  },
  down: async (queryInterface, Sequelize) => {
    // Implement the logic to reverse the changes, if needed
  },
};
