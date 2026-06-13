const {
  updateStatus,
  getStatusValues
} = require("../Controllers/PractitionerController");
const {
  addUser,
  login,
  fetchAll,
  fetchRoles,
  updateUser,
  deleteAdmin,
  fetchUser,
  removeConnection,
  fetchUsersByRoleId
} = require("../Controllers/UserController");
const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();

router.route("/add").post(addUser);

router.route("/edit/:userId").post(Auth, updateUser);

router.route("/login").post(login);

router.route("/update-status").post(Auth, updateStatus);

router.route("/get-status").get(getStatusValues);

router.route("/get-all").get(fetchAll);

router.route("/get-all-roles").get(fetchRoles);

router.route("/get-by-role/:roleId").get(fetchUsersByRoleId);

router.route("/delete-admin/:id").delete(Auth, deleteAdmin);

router.route("/fetch-user/:email").get(fetchUser);
router.route("/remove-connection").post(removeConnection);

module.exports = router;
