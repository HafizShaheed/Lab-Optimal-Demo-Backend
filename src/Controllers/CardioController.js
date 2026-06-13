const db = require("../../models");
const Cardiovascular = db.Cardiovascular;

const upsertCardiovascular = async (req, res) => {
  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const { id } = req.params;

  const {
    RelativesWithDisease,
    RelativesMeasurment,
    SymptomsCD,
    AverageBP,
    MedicationsCD,
    CholestrolCD,
    HeartSurgeries,
    ChronicDisease,
    Diet,
    Fasting,
    Workout,
  } = req.body;

  // Stringify array fields
  const stringifiedRelativesWithDisease = JSON.stringify(RelativesWithDisease);
  const stringifiedRelativesMeasurment = JSON.stringify(RelativesMeasurment);
  const stringifiedSymptomsCD = JSON.stringify(SymptomsCD);
  const stringifiedAverageBP = JSON.stringify(AverageBP);
  const stringifiedMedicationsCD = JSON.stringify(MedicationsCD);
  const stringifiedCholestrolCD = JSON.stringify(CholestrolCD);
  const stringifiedHeartSurgeries = JSON.stringify(HeartSurgeries);
  const stringifiedChronicDisease = JSON.stringify(ChronicDisease);
  const stringifiedDiet = JSON.stringify(Diet);
  const stringifiedFasting = JSON.stringify(Fasting);
  const stringifiedWorkout = JSON.stringify(Workout);

  // Count the number of non-null and non-empty fields
  const filledFieldsCount = Object.values(req.body).filter((value) =>
    Array.isArray(value) ? value.length > 0 : value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 3;

  try {
    // Find the existing Cardiovascular record
    const cardiovascular = await Cardiovascular.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (cardiovascular) {
      await cardiovascular.update({
        customerId: id,
        RelativesWithDisease: stringifiedRelativesWithDisease,
        RelativesMeasurment: stringifiedRelativesMeasurment,
        Symptoms: stringifiedSymptomsCD,
        AverageBP: stringifiedAverageBP,
        Medications: stringifiedMedicationsCD,
        Cholestrol: stringifiedCholestrolCD,
        HeartSurgeries: stringifiedHeartSurgeries,
        ChronicDisease: stringifiedChronicDisease,
        Diet: stringifiedDiet,
        Fasting: stringifiedFasting,
        Workout: stringifiedWorkout,
        CompletedPercentage: completedPercentage,
      });
    } else {
      await Cardiovascular.create({
        customerId: id,
        RelativesWithDisease: stringifiedRelativesWithDisease,
        RelativesMeasurment: stringifiedRelativesMeasurment,
        Symptoms: stringifiedSymptomsCD,
        AverageBP: stringifiedAverageBP,
        Medications: stringifiedMedicationsCD,
        Cholestrol: stringifiedCholestrolCD,
        HeartSurgeries: stringifiedHeartSurgeries,
        ChronicDisease: stringifiedChronicDisease,
        Diet: stringifiedDiet,
        Fasting: stringifiedFasting,
        Workout: stringifiedWorkout,
        CompletedPercentage: completedPercentage,
      });
    }

    return res.status(200).send({
      message: "Cardiovascular data updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getCardiovascular = async (req, res) => {


  const { id } = req.params;

  try {
    // Retrieve Cardiovascular data based on customerId (replace 'Cardiovascular' with your actual model name)
    const cardiovascularData = await Cardiovascular.findOne({
      where: { customerId: id },
    });

    // Check if data exists
    if (!cardiovascularData) {
      return res.status(404).send({ message: "Cardiovascular data not found" });
    }

    // Parse the stringified array fields
    const parsedRelativesWithDisease = JSON.parse(
      cardiovascularData.RelativesWithDisease
    );
    const parsedRelativesMeasurment = JSON.parse(
      cardiovascularData.RelativesMeasurment
    );
    const parsedSymptomsCD = JSON.parse(cardiovascularData.Symptoms);
    const parsedAverageBP = JSON.parse(cardiovascularData.AverageBP);
    const parsedMedicationsCD = JSON.parse(cardiovascularData.Medications);
    const parsedCholestrolCD = JSON.parse(cardiovascularData.Cholestrol);
    const parsedHeartSurgeries = JSON.parse(cardiovascularData.HeartSurgeries);
    const parsedChronicDisease = JSON.parse(cardiovascularData.ChronicDisease);
    const parsedDiet = JSON.parse(cardiovascularData.Diet);
    const parsedFasting = JSON.parse(cardiovascularData.Fasting);
    const parsedWorkout = JSON.parse(cardiovascularData.Workout);

    let parsedCardiovascular = {
      customerId: cardiovascularData.customerId,
      RelativesWithDisease: parsedRelativesWithDisease,
      RelativesMeasurment: parsedRelativesMeasurment,
      SymptomsCD: parsedSymptomsCD,
      AverageBP: parsedAverageBP,
      MedicationsCD: parsedMedicationsCD,
      CholestrolCD: parsedCholestrolCD,
      HeartSurgeries: parsedHeartSurgeries,
      ChronicDisease: parsedChronicDisease,
      Diet: parsedDiet,
      Fasting: parsedFasting,
      Workout: parsedWorkout,
      CompletedPercentage: cardiovascularData.CompletedPercentage,
    }
    // Send the parsed data in the response
    return res.status(200).send({
      message: "Cardiovascular data retrieved successfully",
      cardiovascular: parsedCardiovascular,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = { upsertCardiovascular, getCardiovascular };
