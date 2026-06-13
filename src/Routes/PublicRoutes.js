const {

    getCustomBiomarkers, searchBiomarkerByName,
  } = require("../Controllers/BiomarkerController");

  
  const router = require("express").Router();

  router.route("/get-biomarkers").get(getCustomBiomarkers);

  
router.get("/search", searchBiomarkerByName);

  
  module.exports = router;
  