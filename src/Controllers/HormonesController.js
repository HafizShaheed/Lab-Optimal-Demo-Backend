const db = require("../../models");

const Hormones = db.Hormones;

const upsertHormones = async (req, res) => {
  const { id } = req.params;

  const {
    DescribeYouBest,
    Peculiarities,
    BloodPressure,
    HairProblems,
    Plaque,
    MetabolicMedications,
    TraceableRelatives,
    HormonalDisorders,
    SurgicalInterventionsHM,
    Vitamins,
  } = req.body;

  const stringifyArrays = (data) => Array.isArray(data) ? JSON.stringify(data) : data;



  // Stringify array fields
  const stringifiedDescribeYouBest = stringifyArrays(DescribeYouBest);
  const stringifiedPeculiarities = JSON.stringify(Peculiarities);
  const stringifiedBloodPressure = JSON.stringify(BloodPressure);
  const stringifiedHairProblems = JSON.stringify(HairProblems);
  const stringifiedPlaque = JSON.stringify(Plaque);
  const stringifiedMetabolicMedications = JSON.stringify(MetabolicMedications);
  const stringifiedTraceableRelatives = JSON.stringify(TraceableRelatives);
  const stringifiedHormonalDisorders = JSON.stringify(HormonalDisorders);
  const stringifiedSurgicalInterventionsHM = JSON.stringify(
    SurgicalInterventionsHM
  );
  const stringifiedVitamins = JSON.stringify(Vitamins);

  // Count the number of non-null and non-empty fields
  const filledFieldsCount = Object.values(req.body).filter((value) =>
    Array.isArray(value) ? value.length > 0 : value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 2.5;

  try {
    // Find the existing Hormones record
    const hormones = await Hormones.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (hormones) {
      await hormones.update({
        customerId: id,
        DescribeYouBest: stringifiedDescribeYouBest,
        Peculiarities: stringifiedPeculiarities,
        BloodPressure: stringifiedBloodPressure,
        HairProblems: stringifiedHairProblems,
        Plaque: stringifiedPlaque,
        MetabolicMedications: stringifiedMetabolicMedications,
        TraceableRelatives: stringifiedTraceableRelatives,
        HormonalDisorders: stringifiedHormonalDisorders,
        SurgicalInterventions: stringifiedSurgicalInterventionsHM,
        Vitamins: stringifiedVitamins,
        CompletedPercentage: completedPercentage,
      });
    } else {
      await Hormones.create({
        customerId: id,
        DescribeYouBest: stringifiedDescribeYouBest,
        Peculiarities: stringifiedPeculiarities,
        BloodPressure: stringifiedBloodPressure,
        HairProblems: stringifiedHairProblems,
        Plaque: stringifiedPlaque,
        MetabolicMedications: stringifiedMetabolicMedications,
        TraceableRelatives: stringifiedTraceableRelatives,
        HormonalDisorders: stringifiedHormonalDisorders,
        SurgicalInterventions: stringifiedSurgicalInterventionsHM,
        Vitamins: stringifiedVitamins,
        CompletedPercentage: completedPercentage,
      });
    }

    return res.status(200).send({
      message: "Hormones data updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getHormones = async (req, res) => {

  const { id } = req.params;

  try {
    // Find the Hormones record for the specified customer ID
    const hormones = await Hormones.findOne({
      where: { customerId: id },
    });

    if (!hormones) {
      return res.status(404).send({ message: "Hormones data not found" });
    }

    // Parse the stringified array fields
    // const DescribeYouBest = (hormones.DescribeYouBest);
    const DescribeYouBest = hormones.DescribeYouBest ? hormones.DescribeYouBest : '';
    const Peculiarities = JSON.parse(hormones.Peculiarities);
    const BloodPressure = JSON.parse(hormones.BloodPressure);
    const HairProblems = JSON.parse(hormones.HairProblems);
    const Plaque = JSON.parse(hormones.Plaque);
    const MetabolicMedications = JSON.parse(hormones.MetabolicMedications);
    const TraceableRelatives = JSON.parse(hormones.TraceableRelatives);
    const HormonalDisorders = JSON.parse(hormones.HormonalDisorders);
    const SurgicalInterventionsHM = JSON.parse(hormones.SurgicalInterventions);
    const Vitamins = JSON.parse(hormones.Vitamins);

    const parsedHormones = {
      DescribeYouBest,
      Peculiarities,
      BloodPressure,
      HairProblems,
      Plaque,
      MetabolicMedications,
      TraceableRelatives,
      HormonalDisorders,
      SurgicalInterventionsHM,
      Vitamins,
      CompletedPercentage: hormones.CompletedPercentage,
    }

    // Respond with the parsed data
    return res.status(200).send({
      message: "Hormones data retrieved successfully",
      hormones: parsedHormones,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = { upsertHormones, getHormones };
