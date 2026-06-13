'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Customers', 'isVerified', {
      type: Sequelize.BOOLEAN,
      defaultValue: false, // You can set the default value as per your requirement
      allowNull: false,
    });

    await queryInterface.addColumn('Customers', 'otp', {
      type: Sequelize.INTEGER, // Assuming OTP is a 6-digit string
      allowNull: true, // You can set this to false if OTP is always required
    });

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Customers', 'isVerified');
    await queryInterface.removeColumn('Customers', 'otp');
  }
};
