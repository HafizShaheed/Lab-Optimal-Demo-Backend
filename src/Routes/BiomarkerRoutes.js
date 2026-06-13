const {
  addBiomarker,
  getBiomarkers,
  editBiomarker,
  deleteBiomarker,
  getUnits,
  getCustomBiomarkers,
} = require("../Controllers/BiomarkerController");
const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();

router.route("/add").post(Auth, addBiomarker);

router.route("/get").get(getBiomarkers);


router.route("/get-custom").get(getCustomBiomarkers);


router.route("/edit/:id").post(Auth, editBiomarker);

// router.route("/delete/:id").delete(Auth, deleteBiomarker);

router.route("/getUnits").get(getUnits);

module.exports = router;
