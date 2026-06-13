'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.addColumn("BuildProductOrders", "createdAt", {
      allowNull: false,
        type: Sequelize.DATE // You may need to adjust this based on your requirements
    });
    await queryInterface.addColumn("BuildProductOrders", "updatedAt", {
   
      allowNull: false,
        type: Sequelize.DATE
    });
    await queryInterface.addColumn("BuildProductOrders", "itemPrice", {
   
        defaultValue: 0,
        type: Sequelize.INTEGER
    });
    await queryInterface.addColumn("BuildProductOrders", "quantity", {
   
        defaultValue: 0,
        type: Sequelize.INTEGER
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("BuildProductOrders", "createdAt");
    await queryInterface.removeColumn("BuildProductOrders", "updatedAt");
    await queryInterface.removeColumn("BuildProductOrders", "itemPrice");
    await queryInterface.removeColumn("BuildProductOrders", "quantity");
  }
};