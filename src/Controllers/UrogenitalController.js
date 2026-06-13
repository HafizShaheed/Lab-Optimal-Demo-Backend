const db = require("../../models");

const Urogenital = db.Urogenital;

const upsertUrogenital = async (req, res) => {
  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const { id } = req.params;

  const {
    Urination,
    Description,
    SymptomsUG,
    GenitalPain: Pain,
    KidneyDisease,
    MedicationsUG,
    HereditaryKidneyDisease,
    QtyOfDrink,
    Injuries,
    STD,
  } = req.body;

  // Stringify array fields
  const stringifiedUrination = JSON.stringify(Urination);
  const stringifiedDescription = JSON.stringify(Description);
  const stringifiedSymptomsUG = JSON.stringify(SymptomsUG);
  const stringifiedPain = JSON.stringify(Pain);
  const stringifiedKidneyDisease = JSON.stringify(KidneyDisease);
  const stringifiedMedicationsUG = JSON.stringify(MedicationsUG);
  const stringifiedHereditaryKidneyDisease = JSON.stringify(
    HereditaryKidneyDisease
  );
  const stringifiedQtyOfDrink = JSON.stringify(QtyOfDrink);
  const stringifiedInjuries = JSON.stringify(Injuries);
  const stringifiedSTD = JSON.stringify(STD);

  // Count the number of non-null and non-empty fields
  const filledFieldsCount = Object.values(req.body).filter((value) =>
    Array.isArray(value) ? value.length > 0 : value !== null && value !== ""
  ).length;

  // Calculate the completedPercentage based on the total number of fields
  const totalFields = Object.keys(req.body).length;
  const completedPercentage = (filledFieldsCount / totalFields) * 2;

  try {
    // Find the existing Urogenital record
    const urogenital = await Urogenital.findOne({
      where: { customerId: id },
    });

    // If the record exists, update it; otherwise, create a new one
    if (urogenital) {
      await urogenital.update({
        customerId: id,
        Urination: stringifiedUrination,
        Description: stringifiedDescription,
        Symptoms: stringifiedSymptomsUG,
        Pain: stringifiedPain,
        KidneyDisease: stringifiedKidneyDisease,
        Medications: stringifiedMedicationsUG,
        HereditaryKidneyDisease: stringifiedHereditaryKidneyDisease,
        QtyOfDrink: stringifiedQtyOfDrink,
        Injuries: stringifiedInjuries,
        STD: stringifiedSTD,
        CompletedPercentage: completedPercentage,
      });
    } else {
      await Urogenital.create({
        customerId: id,
        Urination: stringifiedUrination,
        Description: stringifiedDescription,
        Symptoms: stringifiedSymptomsUG,
        Pain: stringifiedPain,
        KidneyDisease: stringifiedKidneyDisease,
        Medications: stringifiedMedicationsUG,
        HereditaryKidneyDisease: stringifiedHereditaryKidneyDisease,
        QtyOfDrink: stringifiedQtyOfDrink,
        Injuries: stringifiedInjuries,
        STD: stringifiedSTD,
        CompletedPercentage: completedPercentage,
      });
    }

    return res.status(200).send({
      message: "Urogenital data updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getUrogenital = async (req, res) => {


  const { id } = req.params;

  try {
    // Find the Urogenital record based on the customer ID
    const urogenital = await Urogenital.findOne({
      where: { customerId: id },
    });

    // If the record exists, return the data; otherwise, return a message
    if (urogenital) {
      const data = {
        Urination: JSON.parse(urogenital.Urination),
        Description: JSON.parse(urogenital.Description),
        SymptomsUG: JSON.parse(urogenital.Symptoms),
        GenitalPain: JSON.parse(urogenital.Pain),
        KidneyDisease: JSON.parse(urogenital.KidneyDisease),
        MedicationsUG: JSON.parse(urogenital.Medications),
        HereditaryKidneyDisease: JSON.parse(urogenital.HereditaryKidneyDisease),
        QtyOfDrink: JSON.parse(urogenital.QtyOfDrink),
        Injuries: JSON.parse(urogenital.Injuries),
        STD: JSON.parse(urogenital.STD),
        CompletedPercentage: urogenital.CompletedPercentage,
      };

      return res.status(200).send({
        message: "Urogenital data retrieved successfully",
        urogenital: data,
      });
    } else {
      return res.status(404).send({ message: "Urogenital data not found" });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

module.exports = { upsertUrogenital, getUrogenital };
