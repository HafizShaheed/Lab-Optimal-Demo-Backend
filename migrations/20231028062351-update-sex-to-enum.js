"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Change the 'sex' column to ENUM
    await queryInterface.changeColumn("BasicInformations", "sex", {
      type: Sequelize.ENUM("male", "female"),
      allowNull: false,
      defaultValue: "male", // Set a default value if needed
    });

    // For existing records, update 'sex' values to either 'male' or 'female'
    await queryInterface.sequelize.query(
      "UPDATE `BasicInformations` SET `sex` = 'male' WHERE `sex` IS NULL OR `sex` = ''"
    );
  },

  async down(queryInterface, Sequelize) {
    // Revert the 'sex' column back to STRING
    await queryInterface.changeColumn("BasicInformations", "sex", {
      type: Sequelize.STRING,
      allowNull: false,
    });
  },
};
