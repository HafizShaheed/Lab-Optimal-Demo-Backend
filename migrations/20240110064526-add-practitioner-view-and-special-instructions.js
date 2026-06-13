'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Orders', 'practitionerView', {
      type: Sequelize.BOOLEAN,
      defaultValue: false, // You can set a default value if needed
      allowNull: false,
    });

    await queryInterface.addColumn('Orders', 'specialInstructions', {
      type: Sequelize.STRING(700),
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Orders', 'practitionerView');
    await queryInterface.removeColumn('Orders', 'specialInstructions');
  }
};
