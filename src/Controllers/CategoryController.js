const db = require("../../models");

const ProductCategories = db.ProductCategories;

const addCategory = async (req, res) => {
  try {
    if (req.user.role == 1 || req.user.role == 4 || req.user.role == 5) {
      const { name } = req.body;
      if (!name) {
        res.status(400).send({ message: "All fields are required" });
      } else {
        const data = await ProductCategories.create({
          name: name,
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

const editCategory = async (req, res) => {
  try {
    if (req.user.role == 1 ||req.user.role == 4 ||req.user.role == 5  ) {
      const id = req.params.id;

      const data = ProductCategories.findOne({ where: { id: id } });

      if (data) {
        const { name } = req.body;

        if (!name) {
          res.status(400).send({ message: "All fields are required" });
        } else {
          const status = await ProductCategories.update(
            {
              name: name,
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
    console.log(err);
    if (err?.errors &&  err?.errors[0]?.validatorKey == "not_unique") {
      return res
        .status(405)
        .send({ message: "Product Category with this name already exists" });
    }
    if (err?.original?.code) {
      return res.status(406).send({ message: "Description too long" });
    }
    return res.status(400).send({ message: "Error occured", err });
  }
};

const getCategories = async (req, res) => {
  try {
    const data = await ProductCategories.findAll({order: [['id', 'DESC']],});

    res.status(200).send({ data });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Error Occured" });
  }
};

const deleteCategory = async (req, res) => {
  try {
    if (req.user.role == 1 || req.user.role == 4) {
      const id = req.params.id;
      const status = await ProductCategories.destroy({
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

module.exports = { addCategory, editCategory, getCategories, deleteCategory };
