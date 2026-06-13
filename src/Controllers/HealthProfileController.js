const db = require("../../models");

const BasicInformation = db.BasicInformation;

const Lifestyle = db.Lifestyle;

const fetchAllPercentages = async (req, res) => {
  try {
    const { id } = req.params;
    const basic = await db.BasicInformation.findOne({
      where: { customerId: id },
      attributes: ["completePercentage"],
    });

    const lifestyle = await db.Lifestyle.findOne({
      where: { customerId: id },
      attributes: ["completedPercentage"],
    });
    const medicalHistory = await db.MedicalHistory.findOne({
      where: { customerId: id },
      attributes: ["completedPercentage"],
    });
    const immunity = await db.Immunity.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });
    const digestive = await db.Digestive.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });
    const nerves = await db.Nerves.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });
    const Respiratory = await db.Respiratory.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });
    const Blood = await db.Blood.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });
    const Hormones = await db.Hormones.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });
    const Liver = await db.Liver.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });
    const Cardiovascular = await db.Cardiovascular.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });
    const Urogenital = await db.Urogenital.findOne({
      where: { customerId: id },
      attributes: ["CompletedPercentage"],
    });

    let BodySystem = {}
    BodySystem.CompletedPercentage =
      ((immunity?.CompletedPercentage > 0 ? immunity?.CompletedPercentage : 0) +
        (digestive?.CompletedPercentage > 0 ? digestive?.CompletedPercentage : 0) +
        (nerves?.CompletedPercentage > 0 ? nerves?.CompletedPercentage : 0) +
        (Respiratory?.CompletedPercentage > 0 ? Respiratory?.CompletedPercentage : 0) +
        (Blood?.CompletedPercentage > 0 ? Blood?.CompletedPercentage : 0) +
        (Hormones?.CompletedPercentage > 0 ? Hormones?.CompletedPercentage : 0) +
        (Liver?.CompletedPercentage > 0 ? Liver?.CompletedPercentage : 0) +
        (Cardiovascular?.CompletedPercentage > 0 ? Cardiovascular?.CompletedPercentage : 0) +
        (Urogenital?.CompletedPercentage > 0 ? Urogenital?.CompletedPercentage : 0));

    BodySystem.CompletedPercentage = parseFloat(BodySystem.CompletedPercentage.toFixed(2));

    let ProfileCompletion = {}
    ProfileCompletion.CompletedPercentage = (
      (BodySystem?.CompletedPercentage > 0 ? BodySystem?.CompletedPercentage : 0) +
      (medicalHistory?.completedPercentage > 0 ? medicalHistory?.completedPercentage : 0) +
      (basic?.completePercentage > 0 ? basic?.completePercentage : 0) +
      (lifestyle?.completedPercentage > 0 ? lifestyle?.completedPercentage : 0)
    );

    ProfileCompletion.CompletedPercentage = parseFloat(ProfileCompletion.CompletedPercentage.toFixed(2));

    const basicInfo = await BasicInformation.findAll({
      where: { CustomerId: id },
      include: "mainGoals", // Include associated MainGoals
    });

    const lifestyleData = await Lifestyle.findOne({
      where: { customerId: id },
    });



    return res.status(200).send({
      basicInfo,
      lifestyleData,
      ProfileCompletion,
      basic,
      lifestyle,
      medicalHistory,
      BodySystem,
      immunity,
      digestive,
      nerves,
      Respiratory,
      Blood,
      Hormones,
      Liver,
      Cardiovascular,
      Urogenital,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occured", err });
  }
};

module.exports = { fetchAllPercentages };
