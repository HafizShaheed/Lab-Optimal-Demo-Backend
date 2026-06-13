'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('Lifestyles', 'smoke', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'diet', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'alcohol', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'unitOfAlcohol', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'exercise', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'hoursOfSleep', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'underStress', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'standPerDay', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'stepsPerDay', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'lastBPcheck', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'BDM', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'BodyFat', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'lastBP', {
      type: Sequelize.STRING(1000),
    });
    await queryInterface.changeColumn('Lifestyles', 'restingHeartRate', {
      type: Sequelize.STRING(1000),
    });


    return Promise.resolve();
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('Lifestyles', 'smoke', {
      type: Sequelize.ENUM(
        'No',
        'Used to smoke but no longer do',
        'Passive smoker',
        'I smoke'
      ),
    });
    await queryInterface.changeColumn('Lifestyles', 'diet', {
      type: Sequelize.ENUM(
        'Standard - A blend of healthy & unhealthy foods',
        'Mostly processed - no restrictions',
        'Vegan - No animal-based products'
      ),
    });
    await queryInterface.changeColumn('Lifestyles', 'alcohol', {
      type: Sequelize.ENUM(
        'No',
        'Former Drinker',
        'Occasionally',
        'On weekends',
        'Drink Daily'
      ),
    });
    await queryInterface.changeColumn('Lifestyles', 'unitOfAlcohol', {
      type: Sequelize.ENUM(
        'None',
        '2-4 Standard drinks',
        '4-8 Standard drinks',
        '8-10 Standard drinks',
        '10+ Standard drinks'
      ),
    });
    await queryInterface.changeColumn('Lifestyles', 'exercise', {
      type: Sequelize.ENUM('Never', '1-2 Hours', '3-5 Hours', '6+ Hours'),
    });
    await queryInterface.changeColumn('Lifestyles', 'hoursOfSleep', {
      type: Sequelize.ENUM(
        '6 Hours',
        '6-7 Hours',
        '7-8 Hours',
        '8.5 - 10 Hours',
        'More than 10 Hours'
      ),
    });
    await queryInterface.changeColumn('Lifestyles', 'underStress', {
      type: Sequelize.ENUM('Rarely', 'Occasionally', 'Often'),
    });
    await queryInterface.changeColumn('Lifestyles', 'standPerDay', {
      type: Sequelize.ENUM('4-8 Hours', '8 Hours+'),
    });
    await queryInterface.changeColumn('Lifestyles', 'stepsPerDay', {
      type: Sequelize.ENUM(
        'Sedentary - working at desk, not walking much',
        'Lightly active - 1.5K - 3K steps per day',
        'Strenuous work - More than 10K steps per day'
      ),
    });
    await queryInterface.changeColumn('Lifestyles', 'lastBPcheck', {
      type: Sequelize.ENUM(
        'Less than a month',
        'Less than 3 months',
        'Less than 6 months',
        'A year ago',
        '1 Year+'
      ),
    });

    // If you have any other changes, add them here...

    return Promise.resolve();
  },
};
