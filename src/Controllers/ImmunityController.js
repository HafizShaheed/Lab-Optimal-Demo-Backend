const db = require("../../models");

const Immunity = db.Immunity;

const addImmunity = async (req, res) => {
  const { id } = req.params;

  const {
    DescribesYouBestIM,
    LifeStyle,
    ChronicDiseases,
    Microbiome,
    Urine,
    ImmuneBoostingMedication,
    InfectiousDiseases,
    Vaccinations,
    AutimmuneDiseases,
  } = req.body;

  // Count the number of non-null fields
  const filledFieldsCount = Object.values(req.body).filter(
    (value) => value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 2;

  try {
    // Find the existing Immunity record
    const immunity = await Immunity.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (immunity) {
      await immunity.update({
        customerId: id,
        DescribesYouBest: JSON.stringify(DescribesYouBestIM),
        LifeStyle: JSON.stringify(LifeStyle),
        ChronicDiseases: JSON.stringify(ChronicDiseases),
        Microbiome: JSON.stringify(Microbiome),
        Urine: JSON.stringify(Urine),
        ImmuneBoostingMedication: JSON.stringify(ImmuneBoostingMedication),
        InfectiousDiseases: JSON.stringify(InfectiousDiseases),
        Vaccinations: JSON.stringify(Vaccinations),
        AutimmuneDiseases: JSON.stringify(AutimmuneDiseases),
        CompletedPercentage: completedPercentage,
      });
    } else {
      await Immunity.create({
        customerId: id,
        DescribesYouBest: JSON.stringify(DescribesYouBestIM),
        LifeStyle: JSON.stringify(LifeStyle),
        ChronicDiseases: JSON.stringify(ChronicDiseases),
        Microbiome: JSON.stringify(Microbiome),
        Urine: JSON.stringify(Urine),
        ImmuneBoostingMedication: JSON.stringify(ImmuneBoostingMedication),
        InfectiousDiseases: JSON.stringify(InfectiousDiseases),
        Vaccinations: JSON.stringify(Vaccinations),
        AutimmuneDiseases: JSON.stringify(AutimmuneDiseases),
        CompletedPercentage: completedPercentage,
      });
    }

    return res.status(200).send({
      message: "Immunity updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getImmunity = async (req, res) => {
  const { id } = req.params;

  try {
    // Find the existing Immunity record
    const immunity = await Immunity.findOne({
      where: { customerId: id },
    });

    if (!immunity) {
      return res.status(404).send({ message: "Immunity record not found" });
    }

    // Parse stringified arrays back to arrays
    const parsedImmunity = {
      DescribesYouBestIM: JSON.parse(immunity.DescribesYouBest) || null,
      LifeStyle: JSON.parse(immunity.LifeStyle) || null,
      ChronicDiseases: JSON.parse(immunity.ChronicDiseases) || null,
      Microbiome: JSON.parse(immunity.Microbiome) || null,
      Urine: JSON.parse(immunity.Urine) || null,
      ImmuneBoostingMedication:
        JSON.parse(immunity.ImmuneBoostingMedication) || null,
      InfectiousDiseases: JSON.parse(immunity.InfectiousDiseases) || null,
      Vaccinations: JSON.parse(immunity.Vaccinations) || null,
      AutimmuneDiseases: JSON.parse(immunity.AutimmuneDiseases) || null,
      CompletedPercentage: immunity.CompletedPercentage || null,
    };

    return res.status(200).send({
      message: "Immunity data retrieved successfully",
      immunity: parsedImmunity,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

module.exports = { addImmunity, getImmunity };
