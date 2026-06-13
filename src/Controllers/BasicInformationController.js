const db = require("../../models");

const BasicInformation = db.BasicInformation;
const MainGoals = db.MainGoals;

const getBasicInfo = async (req, res) => {
  const { id } = req.params;

  try {
    const data = await BasicInformation.findAll({
      where: { CustomerId: id },
      include: "mainGoals", // Include associated MainGoals
    });

    return res.status(200).send({
      message: "BasicInformation retrieved successfully",
      data,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).send({ message: "Error Occurred" });
  }
};

const upsertBasicInfo = async (req, res) => {
  if (req.user.role !== "3") {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const { age, height, weight, sex, mainGoals } = req.body;
  const { id: customerId } = req.params; // Assuming the customer ID is passed as a parameter

  const filledFields = [age, height, weight, sex].filter(Boolean);
  const totalFields = 4; // Assuming there are four fields in BasicInformation model



  const completePercentage = (filledFields.length / totalFields) * 15;

  const transaction = await db.sequelize.transaction();

  try {
    // Try to find the existing BasicInformation record for the customer
    let basicInfo = await BasicInformation.findOne({
      where: { customerId },
      transaction,
    });

    if (!basicInfo) {
      // If the record does not exist, create a new one
      basicInfo = await BasicInformation.create(
        {
          age,
          height,
          weight,
          sex,
          customerId: customerId,
          completePercentage,
        },
        { transaction }
      );
    } else {
      // If the record already exists, update the fields
      await basicInfo.update(
        {
          age,
          height,
          weight,
          sex,
          completePercentage,
        },
        { transaction }
      );

      // Remove existing MainGoals associations
      await basicInfo.setMainGoals([], { transaction });
    }

    if(mainGoals)
    {
        // Add new MainGoals associations
    const mainGoalIds = mainGoals?.map((mainGoal) => mainGoal.id);
    const newMainGoals = await MainGoals.findAll({
      where: { id: mainGoalIds },
      transaction,
    });

    await basicInfo.addMainGoals(newMainGoals, { transaction });

    }

  
    // Commit the transaction
    await transaction.commit();

    return res.status(200).send({
      message: "Basic Information updated successfully",
      basicInfo,
    });
  } catch (err) {
    console.error(err);

    // Rollback the transaction in case of an error
    await transaction.rollback();

    return res.status(500).send({ message: "Error Occurred" });
  }
};




const getMainGoals = async (req, res) =>{
  try{
    const data = await MainGoals.findAll({});

    if(data)
    {
      return res.status(200).send({data: data})
    }
    else{
      return res.status(404).send({message: "Main Goals Not Found"})
    }
  }
  catch(err)
  {
    return res.status(404).send({message: "Internal Server Error"})
  }
}

module.exports = {
  getBasicInfo,
  getMainGoals,
  upsertBasicInfo,
};
