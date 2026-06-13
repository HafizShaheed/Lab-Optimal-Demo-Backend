const db = require("../../models");

const Nerves = db.Nerves;

const upsertNerves = async (req, res) => {
  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }
  const { id } = req.params;
  

  try {
    // Convert array fields to strings
    const {
      trauma,
      Symptoms,
      InfectiousDisease,
      GeneticDiseases,
      NeurodegenerativeDisease,
      SurgicalInterventions,
      PeripheralDisorders,
      MedicationsNV,
      ImpairedCirculations,
      BiteNails,
    } = req.body;

    // Count the number of non-null fields
    const filledFieldsCount = Object.values(req.body).filter(
      (value) => value !== null && value !== ""
    ).length;

    // Calculate the completedPercentage based on the total number of fields
    const totalFields = Object.keys(req.body).length;
    const completedPercentage = (filledFieldsCount / totalFields) * 2;

    // Find the existing Nerves record
    const nerves = await Nerves.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (nerves) {
      await nerves.update({
        customerId: id,
        trauma: JSON.stringify(trauma),
        Symptoms: JSON.stringify(Symptoms),
        InfectiousDisease: JSON.stringify(InfectiousDisease),
        GeneticDiseases: JSON.stringify(GeneticDiseases),
        NeurodegenerativeDisease: JSON.stringify(NeurodegenerativeDisease),
        SurgicalInterventions: JSON.stringify(SurgicalInterventions),
        PeripheralDisorders: JSON.stringify(PeripheralDisorders),
        Medications: JSON.stringify(MedicationsNV),
        ImpairedCirculations: JSON.stringify(ImpairedCirculations),
        BiteNails: JSON.stringify(BiteNails),
        CompletedPercentage: completedPercentage,
      });
    } else {
      await Nerves.create({
        customerId: id,
        trauma: JSON.stringify(trauma),
        Symptoms: JSON.stringify(Symptoms),
        InfectiousDisease: JSON.stringify(InfectiousDisease),
        GeneticDiseases: JSON.stringify(GeneticDiseases),
        NeurodegenerativeDisease: JSON.stringify(NeurodegenerativeDisease),
        SurgicalInterventions: JSON.stringify(SurgicalInterventions),
        PeripheralDisorders: JSON.stringify(PeripheralDisorders),
        Medications: JSON.stringify(MedicationsNV),
        ImpairedCirculations: JSON.stringify(ImpairedCirculations),
        BiteNails: JSON.stringify(BiteNails),
        CompletedPercentage: completedPercentage,
      });
    }

    return res.status(200).send({
      message: "Nerves data updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getNerves = async (req, res) => {
  const { id } = req.params;


  try {
    // Find the existing Nerves record
    const nerves = await Nerves.findOne({
      where: { customerId: id },
    });

    if (nerves) {
      // Parse stringified arrays back to arrays
      const parsedNerves = {
        trauma: JSON.parse(nerves.trauma),
        Symptoms: JSON.parse(nerves.Symptoms),
        InfectiousDisease: JSON.parse(nerves.InfectiousDisease),
        GeneticDiseases: JSON.parse(nerves.GeneticDiseases),
        NeurodegenerativeDisease: JSON.parse(nerves.NeurodegenerativeDisease),
        SurgicalInterventions: JSON.parse(nerves.SurgicalInterventions),
        PeripheralDisorders: JSON.parse(nerves.PeripheralDisorders),
        MedicationsNV: JSON.parse(nerves.Medications),
        ImpairedCirculations: JSON.parse(nerves.ImpairedCirculations),
        BiteNails: JSON.parse(nerves.BiteNails),
        CompletedPercentage: nerves.CompletedPercentage,
      };
      return res.status(200).send({
        message: "Nerves data retrieved successfully",
        nerves: parsedNerves,
      });
    } else {
      return res.status(404).send({ message: "Nerves data not found" });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = { upsertNerves, getNerves };
