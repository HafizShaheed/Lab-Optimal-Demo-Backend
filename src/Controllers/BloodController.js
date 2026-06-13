const db = require("../../models"); // Adjust the path as per your project structure

const Blood = db.Blood;

const upsertBlood = async (req, res) => {
  const { id } = req.params;

  const {
    SymptomsBD,
    Enlarged,
    MedicationsBD,
    SkinColor,
    Nails,
    StoolColor,
    BloodDisorder,
    BloodTransfusion,
    Pain,
    ExoticDisease,
  } = req.body;

  // Stringify array fields
  const stringifiedSymptomsBD = JSON.stringify(SymptomsBD);
  const stringifiedEnlarged = JSON.stringify(Enlarged);
  const stringifiedMedicationsBD = JSON.stringify(MedicationsBD);
  const stringifiedSkinColor = JSON.stringify(SkinColor);
  const stringifiedNails = JSON.stringify(Nails);
  const stringifiedStoolColor = JSON.stringify(StoolColor);
  const stringifiedBloodDisorder = JSON.stringify(BloodDisorder);
  const stringifiedBloodTransfusion = JSON.stringify(BloodTransfusion);
  const stringifiedPain = JSON.stringify(Pain);
  const stringifiedExoticDisease = JSON.stringify(ExoticDisease);

  // Count the number of non-null and non-empty fields
  const filledFieldsCount = Object.values(req.body).filter((value) =>
    Array.isArray(value) ? value.length > 0 : value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 2;


  try {
    // Find the existing Blood record
    const blood = await Blood.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (blood) {
      await blood.update({

        customerId: id,
        Symptoms: stringifiedSymptomsBD,
        Enlarged: stringifiedEnlarged,
        Medications: stringifiedMedicationsBD,
        SkinColor: stringifiedSkinColor,
        Nails: stringifiedNails,
        StoolColor: stringifiedStoolColor,
        BloodDisorder: stringifiedBloodDisorder,
        BloodTransfusion: stringifiedBloodTransfusion,
        Pain: stringifiedPain,
        ExoticDisease: stringifiedExoticDisease,
        CompletedPercentage: completedPercentage,
      });
    } else {
      await Blood.create({
        customerId: id,
        Symptoms: stringifiedSymptomsBD,
        Enlarged: stringifiedEnlarged,
        Medications: stringifiedMedicationsBD,
        SkinColor: stringifiedSkinColor,
        Nails: stringifiedNails,
        StoolColor: stringifiedStoolColor,
        BloodDisorder: stringifiedBloodDisorder,
        BloodTransfusion: stringifiedBloodTransfusion,
        Pain: stringifiedPain,
        ExoticDisease: stringifiedExoticDisease,
        CompletedPercentage: completedPercentage,
      });
    }

    return res.status(200).send({
      message: "Blood data updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getBlood = async (req, res) => {
  const { id } = req.params;
  try {
    // Find the Blood record
    const blood = await Blood.findOne({
      where: { customerId: id },
    });

    if (!blood) {
      return res.status(404).send({ message: "Blood data not found" });
    }

    // Parse stringified arrays back to arrays
    const parsedBlood = {
      SymptomsBD: JSON.parse(blood.Symptoms),
      Enlarged: JSON.parse(blood.Enlarged),
      MedicationsBD: JSON.parse(blood.Medications),
      SkinColor: JSON.parse(blood.SkinColor),
      Nails: JSON.parse(blood.Nails),
      StoolColor: JSON.parse(blood.StoolColor),
      BloodDisorder: JSON.parse(blood.BloodDisorder),
      BloodTransfusion: JSON.parse(blood.BloodTransfusion),
      Pain: JSON.parse(blood.Pain),
      ExoticDisease: JSON.parse(blood.ExoticDisease),
      CompletedPercentage: blood.CompletedPercentage,
    };

    return res.status(200).send({
      message: "Blood data retrieved successfully",
      data: parsedBlood,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = { upsertBlood, getBlood };
