const {
  addUser,
  getPractitioners,
  sendOTP,
  verifyOTP,
  newPassword,
  changeNotification,
  updatePassword,
  updateEmail,
  deletePractitioner,
  updatePractitioner,
  getDeclinedPractitioners,
  getPractitionerById,
  getPendingPractitioners,
  getApprovedPractitioners,
  DeleteSelf,
  verifyEmail,
  getNotificationsByEmail,
  changeRead,
  changeSeenPractitioner,
  getProfilesByName,
  buildConnection,
  getConnected,
  getTestResultsForPractitioner,
  getLatesTestResultsForPractitioner,
  getAllProducts,
  getConnectedOrders,
  suggestTest,
  countClientsAndTest,
  getApprovedConnectedPractitioners
} = require("../Controllers/PractitionerController");
const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();

router.route("/add").post(addUser);
router.route("/get/:id").get(Auth, getPractitionerById)
router.route("/get-all").get(getPractitioners);
router.route("/get-pending").get(getPendingPractitioners);
router.route("/get-declined").get(Auth, getDeclinedPractitioners);
router.route("/get-approved").get(Auth, getApprovedPractitioners);
router.route("/get-connected-practitioners/:id").get(Auth, getApprovedConnectedPractitioners);
router.route("/verify-email").post(verifyEmail)

router.route("/forget-password").post(sendOTP);
router.route("/verify-otp").post(verifyOTP);
router.route("/new-password").post(newPassword);

router.route("/change-notification").post(Auth, changeNotification);

router.route("/update-password").post(Auth, updatePassword);
router.route("/update-email").post(Auth, updateEmail);


router.route("/delete/:id").delete(Auth, deletePractitioner);

router.route("/delete-self").post(Auth, DeleteSelf);

router.route("/update").post(Auth, updatePractitioner);

router.post('/notifications', getNotificationsByEmail);

router.post('/notifications-read', changeRead);

router.post('/account-read', changeSeenPractitioner);

router.get('/get-customer', getProfilesByName);

router.post("/build-connection", buildConnection)

router.get("/get-connected/:practitionerId", getConnected)
router.get("/get-connected-test/:practitionerId", getTestResultsForPractitioner);
router.get("/get-connected-latest-test/:practitionerId", getLatesTestResultsForPractitioner);
router.get("/get-all-products", getAllProducts);
router.get("/get-connected-orders/:practitionerId", getConnectedOrders);
router.post("/suggest-test", suggestTest);
router.get("/count/:practitionerId", countClientsAndTest);


module.exports = router;
