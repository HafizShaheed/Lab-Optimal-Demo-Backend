const {
  addCustomer,
  getCustomers,
  getCustomerByID,
  deleteCustomer,
  changeNotification,
  updateEmail,
  updatePassword,
  updateCustomer,
  updateProfileImage,
  changeStatus,
  verifyEmail,
  getNumberOfMonthlyCustomersAndSourceCounts,
  otpResend,
  getCustomersForPractitioner,
  getPendingConnectionsForCustomer,
  changeStatusConnection,
  deleteConnection,
  getAccepted,
  getDeclined,
  getSuggestedTestsForCustomer,
  addToCart,
  readConnections,
  readSuggestions,
  getVitals,
  getTestedBiomarkers,
  getBiomarkerById,
  getStatuses,
  addToFavorites,
  fetchFavorites,
  calculateRatio,
  calculateNotification,
  fetchTest,
  addCustomerOrderAndResult,

} = require("../Controllers/CustomerController");
const { Auth } = require("../Middlewares/AuthMiddleware");
const path = require("path");
const multer = require("multer");
const { calculateScores, calculateHealthScore, calculateHeartScoresForCustomers, calculateHealthScoresForCustomers } = require("../Controllers/ResultController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, `${__dirname}/../assets/Images`);
  },
  filename: (req, file, cb) => {
    const extname = path.extname(file.originalname);
    const uniqueFilename = `${Date.now()}${extname}`;
    cb(null, uniqueFilename);
  },
});

const upload = multer({ storage: storage });

const router = require("express").Router();

router.route("/add").post(addCustomer);

router.route("/get").get(Auth, getCustomers);

router.route("/get/:id").get(Auth, getCustomerByID);

router.route("/delete").post(Auth, deleteCustomer);

router.route("/change-notificaiton").post(Auth, changeNotification);

router.route("/update-email").post(Auth, updateEmail);

router.route("/update-password").post(Auth, updatePassword);

router.route("/update-customer").post(Auth, updateCustomer);

router.route("/change-status").post(Auth, changeStatus);

router.route("/verify-email").post(verifyEmail)
router.route("/otp-resend").post(otpResend)
router.route("/pending-connections/:customerId").get(getPendingConnectionsForCustomer)


router
  .route("/update-profile")
  .post(
    Auth,
    upload.fields([{ name: "display_picture", maxCount: 1 }]),
    updateProfileImage
  );

router.route("/get-numberOfMonthlyCustomersAndSourceCounts").get(getNumberOfMonthlyCustomersAndSourceCounts);

// AU CODE

router.route("/get-customers-for-practitioner/:practitionerId").get(Auth, getCustomersForPractitioner);
router.route("/change-status-connection").post(Auth, changeStatusConnection);
router.route("/delete-connection").post(Auth, deleteConnection);
router.route("/accepted-connection/:customerId").get(Auth, getAccepted);
router.route("/declined-connection/:customerId").get(Auth, getDeclined);
router.route("/suggested-tests/:customerId").get(Auth, getSuggestedTestsForCustomer);
router.route("/add-to-cart").post(Auth, addToCart);
router.route("/read-connections/:customerId").get(Auth, readConnections);
router.route("/read-suggestions/:customerId").get(Auth, readSuggestions);
router.route("/fetch-vitals/:customerId").get(Auth, getVitals);
router.route("/fetch-biomarkers/:customerId").get(Auth, getTestedBiomarkers);
router.route("/fetch-biomarker-by-id/:biomarkerID/:customerID").get(Auth, getBiomarkerById);
router.route("/fetch-status-id/:customerId").get(Auth, getStatuses);
router.route("/add-to-favorites/:action").post(Auth, addToFavorites);
router.route("/fetch-favourites/:customerId").get(Auth, fetchFavorites);
router.route("/calculate-ratio/:customerId/:biomarkerId").get(Auth, calculateRatio);

router.route("/calculate-heart-score/:customerId").get(Auth, calculateScores)
router.route("/calculate-heart-score/:gender/:dob").get(Auth, calculateHeartScoresForCustomers)
router.route("/calculate-health-score/:customerId").get(Auth, calculateHealthScore)
router.route("/calculate-health-score/:gender/:dob").get( calculateHealthScoresForCustomers)
router.route("/fetch-pending/:customerId").get(Auth, calculateNotification)
router.route("/fetch-quiz-test/:productName").get(fetchTest)
router.route("/add-external-report/new").post(addCustomerOrderAndResult)





module.exports = router;
