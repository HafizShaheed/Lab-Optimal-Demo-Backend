// controllers/MedicalHistoryController.js
const db = require("../../models");
const MedicalHistory = db.MedicalHistory;

const Lifestyle = db.Lifestyle;

const BasicInfo = db.BasicInformation;

const addMedicalHistory = async (req, res) => {
  const { id } = req.params;

  const {
    DiagnosedDiseases,
    FamilyDiseases,
    SymptomsNervous,
    HormonalSymptoms,
    SufferedConditions,
    Allergies,
    Medications,
    Distraction,
    Anxious,
    MenstrualStatus,
    LastPeriod,
    CycleTime,
    MenstrualRegularity
    
  } = req.body;

  // Stringify arrays before updating in the database
  const stringifiedDiagnosedDiseases = JSON.stringify(DiagnosedDiseases);
  const stringifiedFamilyDiseases = JSON.stringify(FamilyDiseases);
  const stringifiedSymptomsNervous = JSON.stringify(SymptomsNervous);
  const stringifiedHormonalSymptoms = JSON.stringify(HormonalSymptoms);
  const stringifiedSufferedConditions = JSON.stringify(SufferedConditions);
  // const stringifiedMenstrualRegularity = JSON.stringify(MenstrualRegularity);
  const stringifiedAllergies = JSON.stringify(Allergies);
  const stringifiedMedications = JSON.stringify(Medications);

  // Count the number of non-null fields
  const filledFieldsCount = Object.values(req.body).filter(
    (value) => value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 15;

  try {
    // Find the existing MedicalHistory record
    const medicalHistory = await MedicalHistory.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (medicalHistory) {
      await medicalHistory.update({
        customerId: id,
        DiagnosedDiseases: stringifiedDiagnosedDiseases,
        FamilyDiseases: stringifiedFamilyDiseases,
        SymptomsNervous: stringifiedSymptomsNervous,
        HormonalSymptoms: stringifiedHormonalSymptoms,
        SufferedConditions: stringifiedSufferedConditions,
        Allergies: stringifiedAllergies,
        Medications: stringifiedMedications,
        mensturalRegularity: MenstrualRegularity,
        Distraction,
        Anxious,
        MenstrualStatus,
        LastPeriod,
        CycleTime,
        completedPercentage,
      });
    } else {
      await MedicalHistory.create({
        customerId: id,
        DiagnosedDiseases: stringifiedDiagnosedDiseases,
        FamilyDiseases: stringifiedFamilyDiseases,
        SymptomsNervous: stringifiedSymptomsNervous,
        HormonalSymptoms: stringifiedHormonalSymptoms,
        SufferedConditions: stringifiedSufferedConditions,
        Allergies: stringifiedAllergies,
        Medications: stringifiedMedications,
        Distraction,
        Anxious,
        MenstrualStatus,
        LastPeriod,
        CycleTime,
        completedPercentage,
        mensturalRegularity: MenstrualRegularity,
      });
    }

    return res.status(200).send({
      message: "Medical History updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getMedicalHistory = async (req, res) => {
  const { id } = req.params;

  try {
    // Find MedicalHistory record for the given customer ID
    const medicalHistory = await MedicalHistory.findOne({
      where: { customerId: id },
    });

    if (!medicalHistory) {
      return res.status(404).send({ message: "MedicalHistory not found" });
    }
    // Parse stringified arrays back to arrays
    const parsedMedicalHistory = {
      DiagnosedDiseases: medicalHistory.DiagnosedDiseases
        ? JSON.parse(medicalHistory.DiagnosedDiseases)
        : "",
      FamilyDiseases: medicalHistory.FamilyDiseases
        ?JSON.parse(medicalHistory.FamilyDiseases)
        : "",
      SymptomsNervous: medicalHistory.SymptomsNervous
        ? JSON.parse(medicalHistory.SymptomsNervous)
        : "",
      HormonalSymptoms: medicalHistory.HormonalSymptoms
        ? JSON.parse(medicalHistory.HormonalSymptoms)
        : "",
      SufferedConditions: medicalHistory.SufferedConditions
        ? JSON.parse(medicalHistory.SufferedConditions)
        : "",
      Allergies: medicalHistory.Allergies
        ? JSON.parse(medicalHistory.Allergies)
        : null,
      Medications: medicalHistory.Medications
        ? JSON.parse(medicalHistory.Medications)
        : null,
      Distraction: medicalHistory.Distraction
        ? JSON.parse(medicalHistory.Distraction)
        : null,
      Anxious: medicalHistory.Anxious
        ? JSON.parse(medicalHistory.Anxious)
        : null,
      MenstrualStatus: medicalHistory.MenstrualStatus
        ? JSON.parse(medicalHistory.MenstrualStatus)
        : null,
      MenstrualRegularity: medicalHistory.mensturalRegularity
        ? JSON.parse(medicalHistory.mensturalRegularity)
        : null,
      LastPeriod: medicalHistory.LastPeriod
        ? JSON.parse(medicalHistory.LastPeriod)
        : null,
      CycleTime: medicalHistory.CycleTime
        ? JSON.parse(medicalHistory.CycleTime)
        : null,
      completedPercentage: medicalHistory.completedPercentage,
    };

    return res.status(200).send({
      message: "MedicalHistory retrieved successfully",
      medicalHistory: parsedMedicalHistory,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

module.exports = {
  addMedicalHistory,
  getMedicalHistory,
};
