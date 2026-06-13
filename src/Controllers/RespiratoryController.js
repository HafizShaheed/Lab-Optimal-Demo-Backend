const db = require("../../models");

const Respiratory = db.Respiratory;

const upsertRespiratory = async (req, res) => {
  const { id } = req.params;

  const { BreathingProblems, SymptomsRP, Working, SeasonalAllergies } = req.body;

  // Convert arrays to JSON strings
  const breathingProblemsString = JSON.stringify(BreathingProblems);
  const SymptomsRPString = JSON.stringify(SymptomsRP);
  const workingString = JSON.stringify(Working);
  const seasonalAllergiesString = JSON.stringify(SeasonalAllergies);

  // Count the number of non-null fields
  const filledFieldsCount = Object.values(req.body).filter(
    (value) => value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 2;

  try {
    // Try to find the existing Respiratory record for the customer
    const [respiratory, created] = await Respiratory.findOrCreate({
      where: { customerId: id },
      defaults: {
        BreathingProblems: breathingProblemsString,
        Symptoms: SymptomsRPString,
        Working: workingString,
        SeasonalAllergies: seasonalAllergiesString,
        CompletedPercentage: completedPercentage,
        customerId: id,
      },
    });

    // If the record was not found and a new one was created, return success message
    if (created) {
      return res.status(201).send({
        message: "Respiratory information added successfully",
        respiratory,
      });
    }

    // If the record already exists, update the fields and completedPercentage
    await respiratory.update({
      BreathingProblems: breathingProblemsString,
      Symptoms: SymptomsRPString,
      Working: workingString,
      SeasonalAllergies: seasonalAllergiesString,
      CompletedPercentage: completedPercentage,
    });

    return res.status(200).send({
      message: "Respiratory information updated successfully",
      respiratory,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getRespiratory = async (req, res) => {

  const { id } = req.params;

  try {
    // Find the Respiratory record for the given customer ID
    const respiratory = await Respiratory.findOne({
      where: { customerId: id },
      attributes: [
        "BreathingProblems",
        "Symptoms",
        "Working",
        "SeasonalAllergies",
        "CompletedPercentage",
      ],
    });

    // If the record exists, return the respiratory information
    if (respiratory) {
      const parsedRespiratory = {
        BreathingProblems: JSON.parse(respiratory.BreathingProblems),
        SymptomsRP: JSON.parse(respiratory.Symptoms),
        Working: JSON.parse(respiratory.Working),
        SeasonalAllergies: JSON.parse(respiratory.SeasonalAllergies),
        CompletedPercentage: respiratory.CompletedPercentage,
      };

      return res.status(200).send({
        message: "Respiratory information retrieved successfully",
        respiratory: parsedRespiratory,
      });
    }

    // If the record does not exist, return a message
    return res
      .status(404)
      .send({ message: "Respiratory information not found" });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = { upsertRespiratory, getRespiratory };
