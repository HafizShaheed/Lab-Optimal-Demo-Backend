const db = require("../../models");

const testType = db.TestType;

const addTestType = async (req, res) => {
  try {
    if (req.user.role == 1 || req.user.role == 4 || req.user.role == 5) {
      const { name, description } = req.body;
      if (!name || !description) {
        res.status(400).send({ message: "All fields are required" });
      } else {
        const data = await testType.create({
          testType: name,
          description: description,
        });

        res.status(201).send({ message: "Item created", data });
      }
    } else {
      res.status(401).send({ message: "Unauthorized" });
    }
  } catch (err) {
    if (err.errors) {

      if (err.errors[0].validatorKey == "not_unique") {
        return res
          .status(405)
          .send({ message: "Test Type with this name already exists" });
      }
    }

    if (err?.original?.code) {
      return res.status(406).send({ message: "Description too long" });
    }

    res.status(500).send({ message: "Internal Server Error" });
  }
};

const editTestType = async (req, res) => {
  try {
    if (req.user.role == 1 ||req.user.role == 4 ||req.user.role == 5  ) {
      const id = req.params.id;

      const data = testType.findOne({ where: { id: id } });

      if (data) {
        const { name, description } = req.body;

        if (!name || !description) {
          res.status(400).send({ message: "All fields are required" });
        } else {
          const status = await testType.update(
            {
              testType: name,
              description: description,
            },
            { where: { id: id } }
          );

          return res
            .status(200)
            .send({ message: "Record updated successfully", data: status });
        }
      } else {
        return res.status(404).send({ message: "Record not found" });
      }
    } else {
      return res.status(401).send({ message: "Unauthorized" });
    }
  } catch (err) {
    if (err?.errors[0]?.validatorKey == "not_unique") {
      return res
        .status(405)
        .send({ message: "Test Type with this name already exists" });
    }
    if (err?.original?.code) {
      return res.status(406).send({ message: "Description too long" });
    }
    return res.status(400).send({ message: "Error occured", err });
  }
};

const getTestTypes = async (req, res) => {
  try {
    const data = await testType.findAll({});

    res.status(200).send({ data });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Error Occured" });
  }
};

const deleteTestType = async (req, res) => {
  try {
    if (req.user.role == 1 || req.user.role == 4) {
      const id = req.params.id;
      const status = await testType.destroy({
        where: {
          id: id,
        },
      });

      if (status) {
        res.status(200).send({ message: "Record deleted successfully" });
      } else {
        res
          .status(402)
          .send({ message: "Error occured due to foreign key issue" });
      }
    } else {
      res.status(401).send({ message: "Unauthorized" });
    }
  } catch (err) {
    console.log(err);

    if(err?.name === "SequelizeForeignKeyConstraintError")
    {
      return res
      .status(402)
      .send({ message: "Error occured due to foreign key issue" });
    }
    return res.status(500).send({ message: "Error Occured while deleting the item" });
  }
};

module.exports = { addTestType, editTestType, getTestTypes, deleteTestType };
