// 20231020000000-create-mainproductlinks.js

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("MainProductLinks", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      mainProductId: {
        type: Sequelize.INTEGER,
        references: {
          model: "MainProducts",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      linksId: {
        type: Sequelize.INTEGER,
        references: {
          model: "Links",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    // Add a unique constraint to prevent duplicate associations
    await queryInterface.addConstraint("MainProductLinks", {
      type: "unique",
      fields: ["mainProductId", "linksId"],
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("MainProductLinks");
  },
};
