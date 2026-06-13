const { getTotalCount } = require("../Controllers/BuildYourOwnController");
const {
  addProduct,
  getProduct,
  getProductPage,
  getProductList,
  deleteProduct,
  editProduct,
  getLinks,
  editImage,
  getThreeProduct,
  getPopular,
  getCategories
} = require("../Controllers/MainProductController");
const { Auth } = require("../Middlewares/AuthMiddleware");
const multer = require("multer");
const router = require("express").Router();
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, __dirname + "/../assets/Images/");
  },
  filename: (req, file, cb) => {
    const extname = path.extname(file.originalname);
    const uniqueFilename = `${Date.now()}${extname}`;
    cb(null, uniqueFilename);
  },
});

const upload = multer({ storage: storage });

router.route("/add").post(
  Auth,
  upload.fields([
    { name: "primary_image", maxCount: 1 },
    { name: "secondary_image", maxCount: 1 },
  ]),
  addProduct
);

router.route("/get").get(getProduct);
router.route("/get-three").get(getThreeProduct);
router.route("/get-product-page").get(getProductPage);
router.route("/get-product-list").get(getProductList);
router.route("/get-product-categories").get(getCategories);

router.route("/delete/:id").delete(Auth, deleteProduct);

router.route("/edit/:id").post(
  Auth,
  editProduct
);

router.route("/editImage/:id").patch(
  Auth,
  upload.fields([
    { name: "primary_image", maxCount: 1 },
    { name: "secondary_image", maxCount: 1 },
  ]),
  editImage
);
router.route("/get-total-count").get(getTotalCount);

router.route("/getLinks").get(getLinks)

router.route("/get-popular").get(getPopular)

module.exports = router;
