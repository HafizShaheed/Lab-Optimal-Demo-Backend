
const { addRecommendation, getRecommendations, getRecommendationsForTests, deleteRecommendation, editRecommendation, getCustomerRecommendations, deleteCustomerRecommendation, addCustomerRecommendation, getBiomarkersByCustomer, createCheckIn } = require("../Controllers/RecommendationController");
const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();

const path = require("path");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, __dirname + "/../assets/Images/recommendation");
  },
  filename: (req, file, cb) => {
    const extname = path.extname(file.originalname);
    const uniqueFilename = `${Date.now()}${extname}`;
    cb(null, uniqueFilename);
  },
});

const upload = multer({ storage: storage });

router.route("/add").post(Auth, upload.fields([{ name: "display_picture", maxCount: 1 }]), addRecommendation);
router.route("/get").get(getRecommendations);
router.route("/get-recommendation-test").get(Auth, getRecommendationsForTests);
router.route("/delete/:id").delete(Auth, deleteRecommendation);
router.route("/customer-delete/:customerId/:recommendationId").delete(Auth, deleteCustomerRecommendation);
router.route("/edit/:id").post(Auth, upload.fields([{ name: "display_picture", maxCount: 1 }]), editRecommendation);
router.route("/get-customer-recommendations/:customerId").get( getCustomerRecommendations);
router.route("/add-customer-recomendation/:action").post(addCustomerRecommendation);
router.route("/get-all-biomarkers/:customerId").get(getBiomarkersByCustomer)
router.route("/add-check-in").post(createCheckIn);


module.exports = router;
