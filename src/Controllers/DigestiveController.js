const db = require("../../models");

const Digestive = db.Digestive;

const upsertDigestive = async (req, res) => {
  const { id } = req.params;

  const {
    DescribesYouBestDG,
    DigestiveDistress,
    BowelMovements,
    Chemicals,
    Pets,
    TypeOfMeat,
    FoodCantEat,
    GastrointestinalDiseases,
    MedicationsDG,
    CompletedPercentage
  } = req.body;

  // Convert arrays to string before storing in the database
  const stringifyArrays = (data) =>
    Array.isArray(data) ? JSON.stringify(data) : data;

  // Convert all array fields to strings
  // const stringifiedDescribesYouBestDG = stringifyArrays(DescribesYouBestDG);
  const stringifiedDescribesYouBestDG = JSON.stringify(DescribesYouBestDG);
  const stringifiedDigestiveDistress = JSON.stringify(DigestiveDistress);
  const stringifiedBowelMovements = JSON.stringify(BowelMovements);
  const stringifiedChemicals = stringifyArrays(Chemicals);
  const stringifiedPets = stringifyArrays(Pets);
  const stringifiedTypeOfMeat = stringifyArrays(TypeOfMeat);
  const stringifiedFoodCantEat = stringifyArrays(FoodCantEat);
  const stringifiedGastrointestinalDiseases = stringifyArrays(
    GastrointestinalDiseases
  );
  const stringifiedMedicationsDG = stringifyArrays(MedicationsDG);

  // Count the number of non-null fields
  let filledFieldsCount = Object.values(req.body).filter(
    (value) => value !== null && value !== ""
  ).length;

  if (CompletedPercentage) {
    filledFieldsCount = filledFieldsCount - 1
  }



  // Calculate the completedPercentage based on the total number of fields
  const totalFields = 9;


  const completedPercentage = (filledFieldsCount / totalFields) * 2.5;


  try {
    // Find the existing Digestive record
    const digestive = await Digestive.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (digestive) {
      await digestive.update({
        customerId: id,
        DescribesYouBest: stringifiedDescribesYouBestDG,
        DigestiveDistress: stringifiedDigestiveDistress,
        BowelMovements: stringifiedBowelMovements,
        Chemicals: stringifiedChemicals,
        Pets: stringifiedPets,
        TypeOfMeat: stringifiedTypeOfMeat,
        FoodCantEat: stringifiedFoodCantEat,
        GastrointestinalDiseases: stringifiedGastrointestinalDiseases,
        Medications: stringifiedMedicationsDG,
        CompletedPercentage: completedPercentage,
      });
    } else {
      await Digestive.create({
        customerId: id,
        DescribesYouBest: stringifiedDescribesYouBestDG,
        DigestiveDistress: stringifiedDigestiveDistress,
        BowelMovements: stringifiedBowelMovements,
        Chemicals: stringifiedChemicals,
        Pets: stringifiedPets,
        TypeOfMeat: stringifiedTypeOfMeat,
        FoodCantEat: stringifiedFoodCantEat,
        GastrointestinalDiseases: stringifiedGastrointestinalDiseases,
        Medications: stringifiedMedicationsDG,
        CompletedPercentage: completedPercentage,
      });
    }

    return res.status(200).send({
      message: "Digestive updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getDigestive = async (req, res) => {
  const { id } = req.params;

  try {
    // Find the Digestive record for the specified customer
    const digestive = await Digestive.findOne({
      where: { customerId: id },
    });


    if (!digestive) {
      return res.status(404).send({ message: "Digestive data not found" });
    }

    // Parse stringified arrays back to arrays
    const parsedDigestive = {
      DescribesYouBestDG: digestive.DescribesYouBest ? JSON.parse(digestive.DescribesYouBest) : '',
      // DigestiveDistress: digestive.DigestiveDistress ?  JSON.parse(digestive.DigestiveDistress) : '',
      DigestiveDistress: digestive.DigestiveDistress ? JSON.parse(digestive.DigestiveDistress) : '',
      BowelMovements: digestive.BowelMovements ? JSON.parse(digestive.BowelMovements) : '',
      Chemicals: digestive.Chemicals ? JSON.parse(digestive.Chemicals) : '',
      Pets: digestive.Pets ? JSON.parse(digestive.Pets) : '',
      TypeOfMeat: digestive.TypeOfMeat ? JSON.parse(digestive.TypeOfMeat) : '',
      FoodCantEat: digestive.FoodCantEat ? JSON.parse(digestive.FoodCantEat) : '',
      GastrointestinalDiseases: digestive.GastrointestinalDiseases ? JSON.parse(digestive.GastrointestinalDiseases) : '',
      MedicationsDG: digestive.Medications ? JSON.parse(digestive.Medications) : '',
      CompletedPercentage: digestive.CompletedPercentage
    };

    return res.status(200).send({
      message: "Digestive data retrieved successfully",
      digestive: parsedDigestive,
    });
  } catch (err) {
    console.log(err, ">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> shaheed")
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = { upsertDigestive, getDigestive };
