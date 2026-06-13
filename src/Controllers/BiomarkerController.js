const db = require("../../models");

const { Op } = require('sequelize');

const Biomarker = db.Biomarkers;

const Units = db.Units;

//ADD BIOMARKER
const addBiomarker = async (req, res) => {
  //middleware used, ID 1 belongs to Admin
  
  if (req.user.role == 1|| req.user.role == 4 || req.user.role == 5 ) {
    try {
      const {
        name,
        unitId,
        description,
        male_desc,
        female_desc,
        long_descriptions,
        deviation,
        test_Testosterone,
        specialist,
        recommendation,
        methods_Increase,
        methods_Decrease,
        references,
        children_Male_References,
        children_Female_References,
        children_Male_Optimal,
        children_Female_Optimal,
        adult_Male_References,
        adult_Female_References,
        adult_Male_Optimal,
        adult_Female_Optimal,
        elder_Male_References,
        elder_Female_References,
        elder_Male_Optimal,
        elder_Female_Optimal,
      } = req.body;

      if (!name || !unitId || (!description && !male_desc && !female_desc)) {
        return res.status(400).send({ message: "All fields are required" });
      } else {
        const data = await Biomarker.create({
          name,
          unitId,
          description,
          male_desc,
          female_desc,
          deviation,
          long_descriptions,
          test_Testosterone,
          specialist,
          recommendation,
          methods_Increase,
          methods_Decrease,
          references,
          children_Male_References,
          children_Female_References,
          children_Male_Optimal,
          children_Female_Optimal,
          adult_Male_References,
          adult_Female_References,
          adult_Male_Optimal,
          adult_Female_Optimal,
          elder_Male_References,
          elder_Female_References,
          elder_Male_Optimal,
          elder_Female_Optimal,
        });
        return res
          .status(201)
          .send({ message: "Biomarker created", data: data });
      }
    } catch (err) {
      let messages = {};

      if (err?.errors) {
        console.log(err.errors);
        err?.errors?.forEach((error) => {
          switch (error.validatorKey) {
            case "isAlpha":
              messages[error.path] = "Valid name required";
              break;

            case "isAlphanumeric":
              messages[error.path] = "Valid description required";
              break;

            case "not_unique":
              messages[error.path] = "This biomarker already exists";
              break;
            // Add more cases for other validators if needed
          }
        });
      } else if (err?.parent?.errno === 1452) {
        messages["Unit Id not found"] =
          "Foreign Key Constraint Failed on Unit ID";
      }

      res.status(400).send({ message: "Biomarker Not Created", err: messages });
    }
  } else {
    res.status(401).send({ message: "Unauthorized" });
  }
};

//GET BIOMARKER
const getBiomarkers = async (req, res) => {
  try {
    const data = await Biomarker.findAll({
      include: [
        {
          model: Units,
          as: "units",
          attributes: ["id", "unit"],
        },
      ],
      order: [['id', 'DESC']], // Assuming there is a createdAt column
    });

    res.status(200).send({ message: "Biomarkers found", data });
  } catch (err) {
    res.status(404).send({ message: "Biomarkers not found" });
  }
};

// SEARCH BIOMARKER BY NAME
const searchBiomarkerByName = async (req, res) => {
  try {
    const { name } = req.query;

    if (!name) {
      return res.status(400).send({ message: "Name parameter is required" });
    }

    const data = await Biomarker.findAll({
      where: {
        name: {
          [Op.like]: `%${name}%` // Using LIKE instead of ILIKE
        }
      },
      include: [
        {
          model: Units,
          as: "units",
          attributes: [ "unit"],
        },
      ],
      limit: 3,
      attributes: ['name', 'description', 'male_desc', 'female_desc', 'deviation', 'test_Testosterone', 'deviation', 'specialist', 'recommendation', 'methods_Increase', 'methods_Decrease', 'references', 'long_descriptions', 'children_Male_References', 'children_Female_References', 'children_Male_Optimal', 'children_Female_Optimal', 'adult_Male_References', 'adult_Female_References', 'adult_Male_Optimal', 'adult_Female_Optimal', 'elder_Male_References', 'elder_Female_References', 'elder_Male_Optimal', 'elder_Female_Optimal'],
     
      order: [['id', 'DESC']],
    });

    if (data.length === 0) {
      return res.status(404).send({ message: "Biomarkers not found" });
    }

    const formattedData = data.map(item => {
      const renamedColumn = 'test_' + item.name; 

      return {
        
      biomarker_name: item.name,
      biomarker_description: item.description,
      biomarker_long_descriptions: item.long_descriptions,
      male_description: item.male_desc,
      female_description: item.female_desc,
      deviation: item.deviation,
      [renamedColumn]: item.test_Testosterone, // Renamed column
      specialist: item.specialist,
      recommendation: item.recommendation,
      methods_to_increase: item.methods_Increase?.split("^^^"),
      methods_to_decrease: item.methods_Decrease?.split("^^^"),
      references: item.references,
      children_male_references_range: JSON.parse(item.children_Male_References),
      children_female_references_range: JSON.parse(item.children_Female_References),
      children_male_optimal_range: JSON.parse(item.children_Male_Optimal),
      children_female_optimal_range: JSON.parse(item.children_Female_Optimal),
      adult_male_references_range: JSON.parse(item.adult_Male_References),
      adult_female_references_range: JSON.parse(item.adult_Female_References),
      adult_male_optimal_range: JSON.parse(item.adult_Male_Optimal),
      adult_female_optimal_range: JSON.parse(item.adult_Female_Optimal),
      elder_male_references_range: JSON.parse(item.elder_Male_References),
      elder_female_references_range: JSON.parse(item.elder_Female_References),
      elder_male_optimal_range: JSON.parse(item.elder_Male_Optimal),
      elder_female_optimal_range: JSON.parse(item.elder_Female_Optimal),
      
    }
    });

    res.status(200).send({ message: "Biomarkers found", formattedData });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Internal Server Error" });
  }
};



const getCustomBiomarkers = async (req, res) => {
  try {
    const data = await Biomarker.findAll({
      include: [
        {
          model: Units,
          as: "units",
          attributes: ["unit"],
        },
      ],
      limit: 3,
      attributes: ['name', 'description', 'male_desc', 'female_desc', 'deviation', 'test_Testosterone', 'deviation', 'specialist', 'recommendation', 'methods_Increase', 'methods_Decrease', 'references', 'long_descriptions', 'children_Male_References', 'children_Female_References', 'children_Male_Optimal', 'children_Female_Optimal', 'adult_Male_References', 'adult_Female_References', 'adult_Male_Optimal', 'adult_Female_Optimal', 'elder_Male_References', 'elder_Female_References', 'elder_Male_Optimal', 'elder_Female_Optimal'],
      order: [['id', 'DESC']], // Assuming there is a createdAt column
    });

    const formattedData = data.map(item => {
      const renamedColumn = 'test_' + item.name; 
      return {
        
      biomarker_name: item.name,
      biomarker_description: item.description,
      biomarker_long_descriptions: item.long_descriptions,
      male_description: item.male_desc,
      female_description: item.female_desc,
      deviation: item.deviation,
      [renamedColumn]: item.test_Testosterone, // Renamed column
      specialist: item.specialist,
      recommendation: item.recommendation,
      methods_to_increase: item.methods_Increase?.split("^^^"),
      methods_to_decrease: item.methods_Decrease?.split("^^^"),
      references: item.references,
      children_male_references_range: JSON.parse(item.children_Male_References),
      children_female_references_range: JSON.parse(item.children_Female_References),
      children_male_optimal_range: JSON.parse(item.children_Male_Optimal),
      children_female_optimal_range: JSON.parse(item.children_Female_Optimal),
      adult_male_references_range: JSON.parse(item.adult_Male_References),
      adult_female_references_range: JSON.parse(item.adult_Female_References),
      adult_male_optimal_range: JSON.parse(item.adult_Male_Optimal),
      adult_female_optimal_range: JSON.parse(item.adult_Female_Optimal),
      elder_male_references_range: JSON.parse(item.elder_Male_References),
      elder_female_references_range: JSON.parse(item.elder_Female_References),
      elder_male_optimal_range: JSON.parse(item.elder_Male_Optimal),
      elder_female_optimal_range: JSON.parse(item.elder_Female_Optimal),
      
    }
    });
    res.status(200).send({ data: formattedData });
  } catch (err) {
    res.status(404).send({ message: "Biomarkers not found" });
  }
};


//EDIT BIOMARKER
const editBiomarker = async (req, res) => {
  try {
    const id = req.params.id;

    const data = await Biomarker.findOne({ where: { id: id } });

    if (data) {
      const {
        name,
        description,
        unitId,
        male_desc,
        female_desc,
        deviation,
        long_descriptions,
        test_Testosterone,
        specialist,
        recommendation,
        methods_Increase,
        methods_Decrease,
        references,
        children_Male_References,
        children_Female_References,
        children_Male_Optimal,
        children_Female_Optimal,
        adult_Male_References,
        adult_Female_References,
        adult_Male_Optimal,
        adult_Female_Optimal,
        elder_Male_References,
        elder_Female_References,
        elder_Male_Optimal,
        elder_Female_Optimal,
      } = req.body;

      if (!name || !unitId || (!description && !male_desc && !female_desc)) {
        return res.status(400).send({ message: "All fields are required" });
      } else {
        const status = await Biomarker.update(
          {
            name,
            description,
            unitId,
            male_desc,
            female_desc,
            deviation,
            test_Testosterone,
            specialist,
            long_descriptions,
            recommendation,
            methods_Increase,
            methods_Decrease,
            references,
            children_Male_References,
            children_Female_References,
            children_Male_Optimal,
            children_Female_Optimal,
            adult_Male_References,
            adult_Female_References,
            adult_Male_Optimal,
            adult_Female_Optimal,
            elder_Male_References,
            elder_Female_References,
            elder_Male_Optimal,
            elder_Female_Optimal,
          },
          {
            where: {
              id: id,
            },
          }
        );

        if (status) {
          const updatedData = await Biomarker.findOne({ where: { id: id } });
          return res.status(200).send({
            message: "Record Successfully Updated",
            data: updatedData,
          });
        }
      }
    } else {
      return res.status(404).send({ message: "Data not found" });
    }
  } catch (err) {
    let messages = [];
    if (err.errors) {
      err.errors.forEach((error) => {
        switch (error.validatorKey) {
          case "isAlpha":
            messages[error.path] = "Valid name required";
            break;

          case "isAlphanumeric":
            messages[error.path] = "Valid description required";
            break;

          case "not_unique":
            messages[error.path] = "Name or Description already exists";
            break;
          // Add more cases for other validators if needed
        }
      });
    }

    if (err.name === "SequelizeUniqueConstraintError") {
      return res
        .status(400)
        .send({ message: "Biomarker with this name already exists" });
    }

    console.log(err);

    return res.status(400).send({ data: messages });
  }
};

//DELETE BIOMARKER
const deleteBiomarker = async (req, res) => {
  try {
    //req.user is coming from the middleware
    if (req.user.role != 1 && req.user.role != 4) {
    
      return res.status(401).send({ message: "NOT AUTHORIZED" });
    }
    const id = req.params.id;

    const status = Biomarker.destroy({ where: { id: id } });

    if (status) {
      res.status(200).send({ message: "Biomarker deleted" });
    }
  } catch (err) {
    res.status(500).send({ message: "Server Error" });
  }
};

//GET UNITS
const getUnits = async (req, res) => {
  try {
    const data = await Units.findAll({});

    return res.status(200).send({ data: data });
  } catch (err) {
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = {
  addBiomarker,
  getBiomarkers,
  editBiomarker,
  deleteBiomarker,
  getUnits,
  getCustomBiomarkers,
  searchBiomarkerByName
};
