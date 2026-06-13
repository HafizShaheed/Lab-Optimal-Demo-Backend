// controllers/LifeStyleController.js
const db = require("../../models");
const Lifestyle = db.Lifestyle;

const upsertLifestyle = async (req, res) => {
  const { id } = req.params;

  let {
    smoke,
    diet,
    alcohol,
    unitsOfAlcohol,
    exercise,
    hoursOfSleep,
    underStress,
    standPerDay,
    stepsPerDay,
    BDM,
    bodyFat,
    lastBPcheck,
    lastBP,
    restingHeart,
  } = req.body;

  // Count the number of non-null fields
  const filledFieldsCount = Object.values(req.body).filter(
    (value) => value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 15;

  if(!bodyFat)
  {
    bodyFat = 0
  }
  if(!restingHeart)
  {
    restingHeart = 0
  }

  try {
    // Try to find the existing Lifestyle record for the customer
    const [lifestyle, created] = await Lifestyle.findOrCreate({
      where: { customerId: id },
      defaults: {
        smoke,
        diet,
        alcohol,
        unitOfAlcohol: unitsOfAlcohol,
        exercise,
        hoursOfSleep,
        underStress,
        standPerDay,
        stepsPerDay,
        BDM,
        BodyFat: parseInt(bodyFat),
        lastBPcheck,
        lastBP,
        restingHeartRate: parseInt(restingHeart),
        completedPercentage,
        customerId: id,
      },
    });

    // If the record was not found and a new one was created, return success message
    if (created) {
      return res.status(201).send({
        message: "Lifestyle added successfully",
        lifestyle,
      });
    }

    // If the record already exists, update the fields and completedPercentage
    await lifestyle.update({
      smoke,
      diet,
      alcohol,
      unitOfAlcohol: unitsOfAlcohol,
      exercise,
      hoursOfSleep,
      underStress,
      standPerDay,
      stepsPerDay,
      BDM,
      BodyFat: bodyFat,
      lastBPcheck,
      lastBP,
      restingHeartRate: restingHeart,
      completedPercentage,
      customerId: id,
    });

    return res.status(200).send({
      message: "Lifestyle updated successfully",
      lifestyle,
    });
  } catch (err) {
    console.log(err);
    if (err?.parent?.errno == 1265) {
      return res.status(400).send({ message: "Invalid Enums" });
    }
    return res.status(500).send({ message: "Error Occurred" });
  }
};

// const getLifeStyle = async (req, res) => {
//   const { id } = req.params;

//   try {
//     // Find the Customer along with its associated Lifestyle
//     const lifestyle = await Lifestyle.findAll({ where: { customerId: id } });

//     return res.status(200).send({ data: lifestyle });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).send({ message: "Error Occurred" });
//   }
// };

const getLifeStyle = async (req, res) => {
  const { id } = req.params;

  // if (req.user.role != 3) {
  //   return res.status(401).send({ message: "Unauthorized" });
  // }

  try {
    // Find the existing Nerves record
    const lifestyle = await Lifestyle.findOne({
      where: { customerId: id },
    });

    if (lifestyle) {
      // Parse stringified arrays back to arrays
      const parsedlifestyle = {
        smoke: JSON.parse(lifestyle.smoke),
        diet: JSON.parse(lifestyle.diet),
        alcohol: JSON.parse(lifestyle.alcohol),
        unitsOfAlcohol: JSON.parse(lifestyle.unitOfAlcohol),
        exercise: JSON.parse(lifestyle.exercise),
        hoursOfSleep: JSON.parse(lifestyle.hoursOfSleep),
        underStress: JSON.parse(lifestyle.underStress),
        standPerDay: JSON.parse(lifestyle.standPerDay),
        stepsPerDay: JSON.parse(lifestyle.stepsPerDay),
        BDM: JSON.parse(lifestyle.BDM),
        bodyFat: JSON.parse(lifestyle.BodyFat),
        lastBPcheck: JSON.parse(lifestyle.lastBPcheck),
        lastBP: (lifestyle.lastBP),
        restingHeart: JSON.parse(lifestyle.restingHeartRate),

        CompletedPercentage: lifestyle.completedPercentage,
      };
      return res.status(200).send({
        message: "Life Style data retrieved successfully",
        lifestyle: parsedlifestyle,
      });
    } else {
      return res.status(404).send({ message: "Life Style data not found" });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = {
  upsertLifestyle,
  getLifeStyle,
};
