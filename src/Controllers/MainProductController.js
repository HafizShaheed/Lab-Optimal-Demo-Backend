const db = require("../../models");

const Product = db.MainProducts;
const Sequelize = require("sequelize");
const Links = db.Links;
const ProductCategories = db.ProductCategories

const addProduct = async (req, res) => {
  try {
    if (req.user.role == 1 || req.user.role == 4 || req.user.role == 5) {
      let {
        name,
        estimatedDays,
        regularPrice,
        salePrice,
        sku,
        testKit,
        shortDescription,
        longDescription,
        testInstructions,
        testPanel,
        links,
        categories,
        testType,
        question1,
        question2,
        question3,
        answer1,
        answer2,
        answer3,
        questions,
        answers
      } = req.body;

      if (!salePrice || salePrice === "") {
        salePrice = 0;
      }


      const primary_image =
        req.files && req.files["primary_image"]
          ? req.files["primary_image"][0].filename
          : null;

      const secondary_image =
        req.files && req.files["secondary_image"]
          ? req.files["secondary_image"][0].filename
          : null;

      const existingProduct = await db.MainProducts.findOne({
        where: {
          name,
          isDeleted: 0,
        },
      });

      if (existingProduct) {
        return res.status(400).send({ message: "This product already exists" });
      }

      await db.sequelize.transaction(async (transaction) => {
        let newProduct = await db.MainProducts.create(
          {
            name,
            estimatedDays,
            regularPrice,
            salePrice,
            sku,
            testKit,
            shortDescription,
            longDescription,
            instructions: testInstructions,
            primaryImagePath: primary_image,
            secondaryImagePath: secondary_image,
            testTypeId: testType,
            Question1: question1,
            Question2: question2,
            Question3: question3,
            Answer1: answer1,
            Answer2: answer2,
            Answer3: answer3,
            questions,
            answers
          },
          { transaction } 
        );

        const productId = newProduct.id;

        if (Array.isArray(testPanel) && testPanel.length > 0) {
          for (const panel of testPanel) {
            let { name, description, biomarkers } = panel;


            biomarkers = biomarkers.split(",");
  
            const newTestPanel = await db.TestPanel.create(
              {
                name,
                description,
                mainProductId: productId,
              },
              { transaction }
            );

            if (Array.isArray(biomarkers) && biomarkers.length > 0) {
              await newTestPanel.setBiomarkers(biomarkers, { transaction });
            }

            await newProduct.addTestPanel(newTestPanel, { transaction });
          }
        }


        categories = categories.split(",");
        links = links.split(",");

        if (Array.isArray(links) && links.length > 0) {
          await newProduct.setLinks(links, { transaction });
        }

        if (Array.isArray(categories) && categories.length > 0) {
          await newProduct.setProductCategories(categories, { transaction });
        }

        res.status(201).send({
          message: "Product added successfully",
          product: newProduct,
          productId,
        });
      });
    } else {
      res.status(401).send({ message: "Unauthorized" });
    }
  } catch (err) {
    console.error(err);

    if (err?.errors) {
      if (err?.errors[0]?.instance instanceof db.MainProducts) {
        return res.status(400).send({ message: "This product already exists" });
      }
      if (err?.errors[0]?.instance instanceof db.TestPanel) {
        return res.status(400).send({ message: "Test Panel already exists" });
      }
    }

    res.status(500).send({ message: "Internal Server Error" });
  }
};

const editImage = async (req, res) => {
  try {
    const productId = req.params.id; // Assuming product ID is part of the route parameters

    const existingProduct = await Product.findByPk(productId);

    if (!existingProduct) {
      return res.status(404).send({ message: "Product not found" });
    }

    // Handle primary image
    if (req.files && req.files.primary_image) {
      const primaryImage = req.files.primary_image[0].filename;
      existingProduct.primaryImagePath = primaryImage;
    }

    // Handle secondary image
    if (req.files && req.files.secondary_image) {
      const secondaryImage = req.files.secondary_image[0].filename;
      existingProduct.secondaryImagePath = secondaryImage;
    }

    // Save changes to the product
    await existingProduct.save();

    res.status(200).send({
      message: "Product images updated successfully",
      product: existingProduct,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

const editProduct = async (req, res) => {
  if (req.user.role == 1 || req.user.role == 4 || req.user.role == 5) {
    const {
      name,
      estimatedDays,
      links,
      categories,
      regularPrice,
      salePrice,
      sku,
      testKit,
      shortDescription,
      longDescription,
      testInstructions,
      testPanel,
      testType,
      question1,
      question2,
      question3,
      answer1,
      answer2,
      answer3,
      questions,
      answers
    } = req.body;

    const productId = req.params.id;

    try {
      await db.sequelize.transaction(async (transaction) => {
        const existingProduct = await db.MainProducts.findOne({
          where: { id: productId },
          transaction,
        });

        if (!existingProduct) {
          return res.status(404).send({ message: "Product not found" });
        }
        
          const nameExists = await db.MainProducts.findOne({
            where: { name: name, isDeleted: 0, id: { [Sequelize.Op.not]: productId  } },
            transaction,
          });

          if (nameExists) {
            return res.status(400).send({ message: "This product already exists" });
          }

        existingProduct.name = name;
        existingProduct.estimatedDays = estimatedDays;
        existingProduct.regularPrice = regularPrice;
        existingProduct.salePrice = salePrice || 0;
        existingProduct.sku = sku;
        existingProduct.testKit = testKit;
        existingProduct.shortDescription = shortDescription;
        existingProduct.longDescription = longDescription;
        existingProduct.instructions = testInstructions;
        existingProduct.testTypeId = testType;
        existingProduct.Question1 = question1;
        existingProduct.Question2 = question2;
        existingProduct.Question3 = question3;
        existingProduct.Answer1 = answer1;
        existingProduct.Answer2 = answer2;
        existingProduct.Answer3 = answer3;
        existingProduct.answers = answers;
        existingProduct.questions = questions

        await existingProduct.save({ transaction });

        if (Array.isArray(testPanel) && testPanel.length > 0) {
          for (const panel of testPanel) {
            let { id, name, description, biomarkers } = panel;

            let existingTestPanel = await db.TestPanel.findOne({
              where: { id: id },
              transaction,
            });

            if (existingTestPanel) {
              existingTestPanel.name = name;
              existingTestPanel.description = description;
              await existingTestPanel.save({ transaction });
            } else {
              existingTestPanel = await db.TestPanel.create(
                {
                  name,
                  description,
                  mainProductId: productId,
                },
                { transaction }
              );
            }
            if (Array.isArray(biomarkers) && biomarkers.length > 0) {
              await existingTestPanel.setBiomarkers(biomarkers, { transaction });
            }
          }
        }


        if (Array.isArray(links) && links.length > 0) {
          await existingProduct.setLinks(links, { transaction });
        }

        if (Array.isArray(categories) && categories.length > 0) {
          await existingProduct.setProductCategories(categories, { transaction });
        }

        res.status(200).send({
          message: "Product updated successfully",
          product: existingProduct,
          productId,
        });
      });
    } catch (err) {
      console.log(err);

      if (err?.errors) {
        if (err?.errors[0]?.instance instanceof db.MainProducts) {
          return res.status(400).send({ message: "This product already exists" });
        }
        if (err?.errors[0]?.instance instanceof db.TestPanel) {
          return res.status(400).send({ message: "Test Panel already exists" });
        }
      }

      res.status(500).send({ message: "Internal Server Error" });
    }
  } else {
    res.status(401).send({ message: "Unauthorized" });
  }
};


const getProduct = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [
        {
          model: db.TestPanel,
          as: "testPanels",
          include: [{ model: db.Biomarkers, as: "biomarkers" }],
        },
        { model: db.Links, as: "links" },
        { model: db.ProductCategories, as: "productCategories" },
        { model: db.TestType, as: "testType" },
      ],
      order: [['id', 'DESC']],
    where: {
      isDeleted: false
    }});

    res.status(200).send({ data: products });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Error Occured" });
  }
};

const getThreeProduct = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [
        {
          model: db.TestPanel,
          as: "testPanels",
          include: [{ model: db.Biomarkers, as: "biomarkers" }],
        },
        {
          model: db.Links,
          as: "links",
          where: { id: 2 }, // Add this condition to filter by linkId
        },
        { model: db.ProductCategories, as: "productCategories" },
        { model: db.TestType, as: "testType" },
      ],
      order: [['id', 'DESC']],
      limit: 4,
      where: {
        isDeleted: false
      }
    });

    res.status(200).send({ data: products });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Error Occured" });
  }
};

const getProductPage = async (req, res) => {
  try {
    const products = await Product.findAll({
      attributes: ["id", "name", "regularPrice", "salePrice"],
      include: [
        {
          model: db.TestPanel,
          as: "testPanels",
          include: [{ model: db.Biomarkers, as: "biomarkers" }],
        },
        { model: db.ProductCategories, as: "productCategories" },
        { model: db.Links, as: "links" }, // Add the 'as' keyword here
        { model: db.TestType, as: "testType" }, // Include the associated TestType
      ],
      order: [['id', 'DESC']],
    });

    res.status(200).send({ data: products });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Error Occurred" });
  }
};

const getProductList = async (req, res) => {
  try {
    const products = await Product.findAll({
      attributes: [
        "id",
        "name",
        "regularPrice",
        "salePrice",
        "sku",
        "updatedAt",
      ],
    });

    res.status(200).send({ data: products });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Error Occurred" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    if (req.user.role == 1 || req.user.role == 4) {
      const id = req.params.id;

      // Update the isDeleted column to 1 instead of physically deleting the record
      const status = await Product.update({isDeleted: true},{ where: { id: id } });

      if (status[0] === 0) {
        return res.status(404).send({ message: "Product not found or already deleted" });
      }

      res.status(200).send({ message: "Product soft-deleted successfully" });
    } else {
      res.status(401).send({ message: "Unauthorized" });
    }
  } catch (err) {
    console.error(err);

    res.status(500).send({ message: "Internal Server Error" });
  }
};


const getLinks = async (req, res) => {
  try {
    const data = await Links.findAll({});

    return res.status(200).send({ data: data })
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "server error" })
  }
}

const getCategories = async (req, res) => {
  try {
    const data = await ProductCategories.findAll({});

    return res.status(200).send({ data: data })
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "server error" })
  }
}

const getPopular = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [
        {
          model: db.TestPanel,
          as: "testPanels",
          include: [{ model: db.Biomarkers, as: "biomarkers" }],
        },
        {
          model: db.Links,
          as: "links",
          where: { id: 1 }, // Add this condition to filter by linkId
        },
        { model: db.ProductCategories, as: "productCategories" },
        { model: db.TestType, as: "testType" },
      ],
      order: [['id', 'DESC']],
      where: {
        isDeleted: false
      }
    });

    res.status(200).send({ data: products });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: "Error Occurred" });
  }
};

module.exports = {
  addProduct,
  getProduct,
  getProductPage,
  editProduct,
  getProductList,
  deleteProduct,
  getLinks,
  editImage,
  getThreeProduct,
  getPopular,
  getCategories
};
