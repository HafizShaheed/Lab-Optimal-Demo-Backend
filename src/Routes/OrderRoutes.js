const { addOrder, getAllOrders, getLatestOrders, getOrderById, getTests, paymentIntent, changeStatus, TRialForPDF, createBiomarkersArray, checkOrder, addExistingOrder, externalReportExisting, externalReportNew } = require("../Controllers/OrderController");
const { addResult, getResultsByCustomer, getResultsByTestIdAndProductId, getLatestResultsByCustomer, getResultsInPdf, getHistory, getTestedMatchingBiomarkerByCustomer, addInstructions, calculateScores } = require("../Controllers/ResultController");
const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();


//todo Test;
router.route("/add").post(Auth, addOrder);
router.route("/external-report-existing").post( externalReportExisting);
router.route("/external-report-new").post(externalReportNew);
router.route("/check").post(Auth, checkOrder);

router.route("/payment").post(Auth, paymentIntent);

router.route("/getAll").get(getAllOrders);

router.route("/get-latest").get(getLatestOrders);

router.route("/getOrderByID/:id").get(getOrderById)

router.route("/gettestByCustomer/:id").get(getTests)

router.route("/addResult").post(addResult)
router.route("/changeStatus").post(Auth, changeStatus)

router.route("/getResult/:customerId").get(getResultsByCustomer)

router.route("/getTestDetails").post(getResultsByTestIdAndProductId)
router.route("/getLatestResult/:customerId").get(getLatestResultsByCustomer)

router.route("/printTestDetails").post(getResultsInPdf);

router.route("/PDFviaEmail").get(TRialForPDF);

router.route("/getResult").post(getHistory)
router.route("/getBiomarkers").get(createBiomarkersArray)
router.route("/getMatchingByCustomer/:customerId").get(getTestedMatchingBiomarkerByCustomer)
router.route("/add-instruction").post(addInstructions)
router.route("/get-calculated-scores/:customerId").get(calculateScores)


module.exports = router;
