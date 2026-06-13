const {
  addTestType,
  editTestType,
  getTestTypes,
  deleteTestType,
} = require("../Controllers/TestTypeController");
const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();

router.route("/add").post(Auth, addTestType);

router.route("/edit/:id").patch(Auth, editTestType);

router.route("/delete/:id").delete(Auth, deleteTestType);

router.route("/get").get(Auth, getTestTypes);

module.exports = router;
