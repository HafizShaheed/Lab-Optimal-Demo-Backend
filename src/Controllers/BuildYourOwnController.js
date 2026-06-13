const db = require("../../models");
const { Op } = require("sequelize");
const Product = db.BuildProducts;
const Biomarker = db.Biomarkers; // Assuming you have a Biomarker model
const Main = db.MainProducts;
const Practitioner = db.Practitioner;
const Customer = db.Customer;
const Order = db.Order;

const addProduct = async (req, res) => {
  if (req.user.role == 1 || req.user.role == 4 || req.user.role == 5) {
    const { name, regularPrice, salePrice, sku, testKit, biomarkers } =
      req.body;

    if (!name || !regularPrice || !biomarkers) {
      res.status(400).send({ message: "All fields are required" });
    } else {
      if (regularPrice <= 0) {
        res
          .status(400)
          .send({ message: "Regular Price should be a positive value" });
      } else {
        if (salePrice && parseFloat(salePrice) > parseFloat(regularPrice)) {
          res
            .status(400)
            .send({ message: "Sale Price should be less than regular price" });
        } else if (parseFloat(regularPrice) <= 0) {
          return res
            .status(400)
            .send({ message: "Regular Price should be greater than 0" });
        } else {

          const data = await Product.findOne({where: {
            name: name, isDeleted: false
          }})

          if(data)
          {
            return res
                .status(400)
                .send({ message: "Product with this name already exists" });
          }

          try {
            // Step 1: Create the Product
            const newProduct = await Product.create({
              name,
              regularPrice,
              salePrice,
              sku,
              testKit,
            });

            // Step 2: Retrieve or Create Biomarkers
            const biomarkerInstances = await Promise.all(
              biomarkers.map(async (biomarkerId) => {
                // Check if the biomarker already exists

                const biomarker = await Biomarker.findByPk(biomarkerId);

                return biomarker;
              })
            );

            // Step 3: Associate Product with Biomarkers
            await newProduct.setBiomarkers(biomarkerInstances);

            res.status(201).send({ message: "Product added successfully" });
          } catch (error) {
            console.error(error.parent.sqlMessage);

            if (
              error.parent.sqlMessage == "Column 'BiomarkerId' cannot be null"
            ) {
              return res.status(404).send({
                message: "Biomarker id doesn't exist in the database",
              });
            } else if (
              error.parent.sqlMessage ==
              `Duplicate entry '${name}' for key 'buildproducts.name'`
            ) {
              return res
                .status(400)
                .send({ message: "Product with this name already exists" });
            }
            res.status(500).send({ message: "Internal Server Error" });
          }
        }
      }
    }
  } else {
    res.status(401).send({ message: "Unauthorized" });
  }
};

const editProduct = async (req, res) => {
  try {
    if (req.user.role == 1 || req.user.role == 4 || req.user.role == 5) {
      const id = req.params.id;
      let { name, regularPrice, salePrice, sku, testKit, biomarkers } =
        req.body;

      if (!name || !regularPrice || !biomarkers) {
        res.status(400).send({ message: "All fields are required" });
      } else {
        if (regularPrice <= 0) {
          res
            .status(400)
            .send({ message: "Regular Price must be a positive value" });
        } else if (salePrice && parseFloat(regularPrice) < parseFloat(salePrice)) {
          res
            .status(400)
            .send({ message: "Sale Price should be less than Regular Price" });
        } else if (regularPrice <= 0) {
          return res
            .status(400)
            .send({ message: "Regular Price should be greater than 0" });
        } else {

          if (!salePrice) {
            salePrice = 0;
          }

          const existingProduct = await Product.findByPk(id);

          if (!existingProduct) {
            res.status(404).send({ message: "Product not found" });
          } else {


            const data = await Product.findOne({where: {
              name: name, isDeleted: false
            }})

            
            if(data && data?.id != id)
            {
              return res
                  .status(400)
                  .send({ message: "Product with this name already exists" });
            }


            // Update the product
            await existingProduct.update({
              name,
              regularPrice,
              salePrice,
              sku,
              testKit,
            });

            // Retrieve or Create Biomarkers
            const biomarkerInstances = await Promise.all(
              biomarkers.map(async (biomarkerId) => {
                // Check if the biomarker already exists
                let biomarker = await Biomarker.findByPk(biomarkerId);

                return biomarker;
              })
            );

            // Update the association between the product and biomarkers
            await existingProduct.setBiomarkers(biomarkerInstances);

            res.status(200).send({ message: "Product updated successfully" });
          }
        }
      }
    } else {
      res.status(401).send({ message: "Unauthorized" });
    }
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

const getWebProducts = async (req, res) => {
  try {
    const data = await Product.findAll({
      include: [
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ["id", "name", "description"], // Adjust the attributes as needed
          through: {
            attributes: [], // To exclude any attributes from the intermediary table
          },
        },
      ],
      attributes: ["id", "name", "regularPrice", "salePrice"],
      order: [['id', 'DESC']],
      where: {
        isDeleted: false
      }
    });

    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "ERROR OCCURED" });
  }
};

const getProducts = async (req, res) => {
  try {
    const data = await Product.findAll({
      include: [
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ["id", "name", "description"], // Adjust the attributes as needed
          through: {
            attributes: [], // To exclude any attributes from the intermediary table
          }
        },
      ],
      attributes: [
        "id",
        "name",
        "regularPrice",
        "salePrice",
        "sku",
        "testKit",
        "updatedAt",
      ],
      order: [['id', 'DESC']],

      where: {
        isDeleted: false
      }
    });
    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Server Error" });
  }
};

const getSingleProduct = async (req, res) => {
  try {
    const id = req.params.id;

    const data = await Product.findOne({
      where: { id: id, isDeleted: false },
      include: [
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ["id", "name", "description"], // Adjust the attributes as needed
          through: {
            attributes: [], // To exclude any attributes from the intermediary table
          },
        },
      ],
      attributes: [
        "id",
        "name",
        "regularPrice",
        "salePrice",
        "sku",
        "testKit",
        "updatedAt",
      ],
    });

    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Server Error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    if (req.user.role == 1 || req.user.role == 4) {
      const id = req.params.id;

      const data = await Product.update({isDeleted: true},{ where: { id: id } });

      res.status(200).send({ message: "Item removed", data });
    } else {
      res.status(401).send({ message: "Unauthorized" });
    }
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Error Occured" });
  }
};


const getTotalCount = async (req, res) => {
  try {
    // Use Sequelize's count function to get the count of main products
    const mainProductCount = await Main.count({
      where: {
        isDeleted: false
      }
    });

    // Assuming 'productType' is a field in your MainProducts model to distinguish between main products and build-your-own products
    const buildYourOwnProductCount = await Product.count({where: {
      isDeleted: false
    }});

    // Calculate the total count by summing both counts
    const totalProductCount = mainProductCount + buildYourOwnProductCount;
    // totalPractitionertCount 
    const totalPractitionertCount = await Practitioner.count({
      where: {
        status: {
          [Op.or]: ["ACTIVE", "INACTIVE"]
        },
        isDeleted: false
      }
    });

    const totalCustomerCount = await Customer.count({
      where: {
        isVerified:
          true,
          isDeleted: false

      }
    });

    const totalOrderCount = await Order.count();



    res.status(200).json({ totalProductCount, totalPractitionertCount, totalCustomerCount,totalOrderCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};


module.exports = {
  addProduct,
  getProducts,
  getWebProducts,
  getSingleProduct,
  deleteProduct,
  editProduct,
  getTotalCount,
};
