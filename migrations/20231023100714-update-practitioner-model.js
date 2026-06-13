"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Practitioners", "receiveNotification", {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
      allowNull: false,
    });

    await queryInterface.removeColumn("Practitioners", "postalAddress2");
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn("Practitioners", "postalAddress2", {
      type: Sequelize.STRING(200),
    });

    await queryInterface.removeColumn("Practitioners", "receiveNotification");
  },
};
