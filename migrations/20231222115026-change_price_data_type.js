"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn("MainProducts", "regularPrice", {
      type: Sequelize.FLOAT,
      allowNull: true, // Modify this if necessary
    });

    await queryInterface.changeColumn("MainProducts", "salePrice", {
      type: Sequelize.FLOAT,
      allowNull: true, // Modify this if necessary
    });
  },

  down: async (queryInterface, Sequelize) => {
    // If you need to revert the changes, you can add code here
    // For example:
    // await queryInterface.changeColumn("MainProducts", "regularPrice", {
    //   type: Sequelize.INTEGER,
    //   allowNull: true, // Modify this if necessary
    // });

    // await queryInterface.changeColumn("MainProducts", "salePrice", {
    //   type: Sequelize.INTEGER,
    //   allowNull: true, // Modify this if necessary
    // });
  },
};
