const db = require("../../models");

const Liver = db.Liver;

const upsertLiver = async (req, res) => {
  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const { id } = req.params;

  const {
    Hepatitis,
    ChangeInBodilyWaste,
    MedicationsLV,
    GeneticConditions,
    FattyFoods,
    ToxicSubstance,
    Poisoning,
    SymptomsLV,
    AbdominalPain,
  } = req.body;

  // Stringify array fields
  const stringifiedHepatitis = JSON.stringify(Hepatitis);
  const stringifiedChangeInBodilyWaste = JSON.stringify(ChangeInBodilyWaste);
  const stringifiedMedicationsLV = JSON.stringify(MedicationsLV);
  const stringifiedGeneticConditions = JSON.stringify(GeneticConditions);
  const stringifiedFattyFoods = JSON.stringify(FattyFoods);
  const stringifiedToxicSubstance = JSON.stringify(ToxicSubstance);
  const stringifiedPoisoning = JSON.stringify(Poisoning);
  const stringifiedSymptomsLV = JSON.stringify(SymptomsLV);
  const stringifiedAbdominalPain = JSON.stringify(AbdominalPain);

  // Count the number of non-null and non-empty fields
  const filledFieldsCount = Object.values(req.body).filter((value) =>
    Array.isArray(value) ? value.length > 0 : value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 2;

  try {
    // Find the existing Liver record
    const liver = await Liver.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (liver) {
      await liver.update({
        customerId: id,
        Hepatitis: stringifiedHepatitis,
        ChangeInBodilyWaste: stringifiedChangeInBodilyWaste,
        Medications: stringifiedMedicationsLV,
        GeneticConditions: stringifiedGeneticConditions,
        FattyFoods: stringifiedFattyFoods,
        ToxicSubstance: stringifiedToxicSubstance,
        Poisoning: stringifiedPoisoning,
        Symptoms: stringifiedSymptomsLV,
        AbdominalPain: stringifiedAbdominalPain,
        CompletedPercentage: completedPercentage,
      });
    } else {
      await Liver.create({
        customerId: id,
        Hepatitis: stringifiedHepatitis,
        ChangeInBodilyWaste: stringifiedChangeInBodilyWaste,
        Medications: stringifiedMedicationsLV,
        GeneticConditions: stringifiedGeneticConditions,
        FattyFoods: stringifiedFattyFoods,
        ToxicSubstance: stringifiedToxicSubstance,
        Poisoning: stringifiedPoisoning,
        Symptoms: stringifiedSymptomsLV,
        AbdominalPain: stringifiedAbdominalPain,
        CompletedPercentage: completedPercentage,
      });
    }

    return res.status(200).send({
      message: "Liver data updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getLiver = async (req, res) => {
  const { id } = req.params;

  try {
    let liverData = await Liver.findOne({
      where: { customerId: id },
    });

    if (!liverData) {
      return res.status(404).send({ message: "Liver data not found" });
    }

    // Parse array fields from string to JSON
    const parsedData = {
      Hepatitis : JSON.parse(liverData.Hepatitis),
      ChangeInBodilyWaste : JSON.parse(liverData.ChangeInBodilyWaste),
      MedicationsLV : JSON.parse(liverData.Medications),
      GeneticConditions : JSON.parse(liverData.GeneticConditions),
      FattyFoods : JSON.parse(liverData.FattyFoods),
      ToxicSubstance : JSON.parse(liverData.ToxicSubstance),
      Poisoning : JSON.parse(liverData.Poisoning),
      SymptomsLV : JSON.parse(liverData.Symptoms),
      AbdominalPain : JSON.parse(liverData.AbdominalPain),
    }
    // liverData.Hepatitis = JSON.parse(liverData.Hepatitis);
    // liverData.ChangeInBodilyWaste = JSON.parse(liverData.ChangeInBodilyWaste);
    // liverData.MedicationsLV = JSON.parse(liverData.Medications);
    // liverData.GeneticConditions = JSON.parse(liverData.GeneticConditions);
    // liverData.FattyFoods = JSON.parse(liverData.FattyFoods);
    // liverData.ToxicSubstance = JSON.parse(liverData.ToxicSubstance);
    // liverData.Poisoning = JSON.parse(liverData.Poisoning);
    // liverData.SymptomsLV = JSON.parse(liverData.Symptoms);
    // liverData.AbdominalPain = JSON.parse(liverData.AbdominalPain);


    return res.status(200).json({
      message: "Liver data retrieved successfully",
      liver: parsedData,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = {
  upsertLiver,
  getLiver,
};
