"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Biomarkers", "male_desc", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "female_desc", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "deviation", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "test_Testosterone", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "specialist", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "recommendation", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "methods_Increase", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "methods_Decrease", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "references", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "children_Male_References", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "children_Female_References", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "children_Male_Optimal", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "children_Female_Optimal", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "adult_Male_References", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "adult_Female_References", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "adult_Male_Optimal", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "adult_Female_Optimal", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "elder_Male_References", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "elder_Female_References", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "elder_Male_Optimal", {
      type: Sequelize.STRING(500),
    });
    await queryInterface.addColumn("Biomarkers", "elder_Female_Optimal", {
      type: Sequelize.STRING(500),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Biomarkers", "deviation");
    await queryInterface.removeColumn("Biomarkers", "test_Testosterone");
    await queryInterface.removeColumn("Biomarkers", "specialist");
    await queryInterface.removeColumn("Biomarkers", "recommendation");
    await queryInterface.removeColumn("Biomarkers", "methods_Increase");
    await queryInterface.removeColumn("Biomarkers", "methods_Decrease");
    await queryInterface.removeColumn("Biomarkers", "references");
    await queryInterface.removeColumn("Biomarkers", "children_Male_References");
    await queryInterface.removeColumn(
      "Biomarkers",
      "children_Female_References"
    );
    await queryInterface.removeColumn("Biomarkers", "children_Male_Optimal");
    await queryInterface.removeColumn("Biomarkers", "children_Female_Optimal");
    await queryInterface.removeColumn("Biomarkers", "adult_Male_References");
    await queryInterface.removeColumn("Biomarkers", "adult_Female_References");
    await queryInterface.removeColumn("Biomarkers", "adult_Male_Optimal");
    await queryInterface.removeColumn("Biomarkers", "adult_Female_Optimal");
    await queryInterface.removeColumn("Biomarkers", "elder_Male_References");
    await queryInterface.removeColumn("Biomarkers", "elder_Female_References");
    await queryInterface.removeColumn("Biomarkers", "elder_Male_Optimal");
    await queryInterface.removeColumn("Biomarkers", "elder_Female_Optimal");
  },
};
