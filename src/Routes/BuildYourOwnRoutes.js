const {
  addProduct,
  getProducts,
  getWebProducts,
  getSingleProduct,
  deleteProduct,
  editProduct,
} = require("../Controllers/BuildYourOwnController");
const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();

router.route("/add").post(Auth, addProduct);

router.route("/get").get(getProducts);
router.route("/get-web").get(getWebProducts);
router.route("/get-single/:id").get(getSingleProduct);

router.route("/delete/:id").delete(Auth, deleteProduct);

router.route("/update/:id").post(Auth, editProduct);

module.exports = router;
