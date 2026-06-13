"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Immunities", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      DescribesYouBest: {
        type: Sequelize.STRING,
      },
      LifeStyle: {
        type: Sequelize.STRING,
      },
      ChronicDiseases: {
        type: Sequelize.STRING,
      },
      Microbiome: {
        type: Sequelize.STRING,
      },
      Urine: {
        type: Sequelize.STRING,
      },
      ImmuneBoostingMedication: {
        type: Sequelize.STRING,
      },
      InfectiousDiseases: {
        type: Sequelize.STRING,
      },
      Vaccinations: {
        type: Sequelize.STRING,
      },
      AutimmuneDiseases: {
        type: Sequelize.STRING,
      },
      CompletedPercentage: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
      },
      customerId: {
        type: Sequelize.INTEGER,
        references: {
          model: "Customers", // Assuming your Customer model is named 'Customer'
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

    // Add the foreign key constraint
    await queryInterface.addConstraint("Immunities", {
      fields: ["customerId"],
      type: "foreign key",
      name: "fk_immunities_customer",
      references: {
        table: "Customers",
        field: "id",
      },
      onDelete: "cascade",
      onUpdate: "cascade",
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint(
      "Immunities",
      "fk_immunities_customer"
    );
    await queryInterface.dropTable("Immunities");
  },
};
