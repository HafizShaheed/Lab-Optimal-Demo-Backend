const {
  getBasicInfo,
  upsertBasicInfo,
  getMainGoals,
} = require("../Controllers/BasicInformationController");
const {
  upsertBlood,
  getBlood
} = require("../Controllers/BloodController");
const {
  upsertCardiovascular,
  getCardiovascular,
} = require("../Controllers/CardioController");
const {
  upsertDigestive,
  getDigestive,
} = require("../Controllers/DigestiveController");
const {
  fetchAllPercentages,
} = require("../Controllers/HealthProfileController");
const {
  upsertHormones,
  getHormones,
} = require("../Controllers/HormonesController");
const {
  addImmunity,
  getImmunity,
} = require("../Controllers/ImmunityController");
const {
  upsertLifestyle,
  getLifeStyle,
} = require("../Controllers/LifeStyleController");
const {
  upsertLiver,
  getLiver
} = require("../Controllers/LiverController");
const {
  addMedicalHistory,
  getMedicalHistory,
} = require("../Controllers/MedicalHistoryController");
const { upsertNerves, getNerves } = require("../Controllers/NerveController");
const {
  upsertRespiratory,
  getRespiratory
} = require("../Controllers/RespiratoryController");
const {
  upsertUrogenital,
  getUrogenital,
} = require("../Controllers/UrogenitalController");

const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();

router.route("/basic-info/add/:id").post(Auth, upsertBasicInfo);
router.route("/basic-info/get/:id").get(Auth, getBasicInfo);

router.route("/main-goals/get").get(Auth, getMainGoals);

router.route("/lifestyle/add/:id").post(Auth, upsertLifestyle);
router.route("/lifestyle/get/:id").get(Auth, getLifeStyle);

router.route("/medical-history/add/:id").post(Auth, addMedicalHistory);
router.route("/medical-history/get/:id").get(Auth, getMedicalHistory);

router.route("/immunity/add/:id").post(Auth, addImmunity);
router.route("/immunity/get/:id").get(Auth, getImmunity);

router.route("/digestive/add/:id").post(Auth, upsertDigestive);
router.route("/digestive/get/:id").get(Auth, getDigestive);

router.route("/nerves/add/:id").post(Auth, upsertNerves);
router.route("/nerves/get/:id").get(Auth, getNerves);

router.route("/respiratory/add/:id").post(Auth, upsertRespiratory);
router.route("/respiratory/get/:id").get(Auth, getRespiratory);

router.route("/blood/add/:id").post(Auth, upsertBlood);
router.route("/blood/get/:id").get(Auth, getBlood);

router.route("/hormones/add/:id").post(Auth, upsertHormones);
router.route("/hormones/get/:id").get(Auth, getHormones);

router.route("/liver/add/:id").post(Auth, upsertLiver);
router.route("/liver/get/:id").get(Auth, getLiver);

router.route("/cardio/add/:id").post(Auth, upsertCardiovascular);
router.route("/cardio/get/:id").get(Auth, getCardiovascular);

router.route("/urogenital/add/:id").post(Auth, upsertUrogenital);
router.route("/urogenital/get/:id").get(Auth, getUrogenital);

router.route("/fetch-percentage/:id").get(Auth, fetchAllPercentages);

module.exports = router;
