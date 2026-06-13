"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create the BlogPostCategories junction table
    await queryInterface.createTable("BlogPostCategories", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      BlogPostId: {
        type: Sequelize.INTEGER,
        references: {
          model: "BlogPosts",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      CategoryId: {
        type: Sequelize.INTEGER,
        references: {
          model: "Categories",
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

    // Add the foreign key constraint to the BlogPosts table
    await queryInterface.addColumn("BlogPosts", "CategoryId", {
      type: Sequelize.INTEGER,
      references: {
        model: "Categories",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Drop the junction table and remove the foreign key
    await queryInterface.dropTable("BlogPostCategories");
    await queryInterface.removeColumn("BlogPosts", "CategoryId");
  },
};
