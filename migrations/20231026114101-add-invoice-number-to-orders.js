"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if the column exists before modifying it
    const orderTableInfo = await queryInterface.describeTable("Orders");

    if (orderTableInfo.invoiceNumber) {
      await queryInterface.changeColumn("Orders", "invoiceNumber", {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      });

      // Set initial invoice numbers based on customer IDs for MySQL
      await queryInterface.sequelize.query(`
        UPDATE Orders AS o
        JOIN Customers AS c ON o.customerId = c.id
        SET o.invoiceNumber = CONCAT(c.id, '-', o.id);
      `);
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Revert the changes if needed
    await queryInterface.changeColumn("Orders", "invoiceNumber", {
      type: Sequelize.STRING,
      allowNull: true, // Adjust as needed
      unique: false, // Adjust as needed
    });
  },
};
