const {
  addBlog,
  getBlogs,
  getBlogsLength,
  deleteBlogs,
  updateBlog,
  getCategories,
  updateCount,
  getBlogPost,
  getPopularBlogs,
  getPublishCount,
  getPostCountByStatus,
  getDrafts,
  getTrashed,
  deletePermBlogs,
  getBlogsByCategory,
  getLatest,
  getLatestByCategories,
  changeStatus,
  searchBlogs,
  searchItems,
  getBlogBYBiomarker,
  getBlogByBiomarker,
} = require("../Controllers/BlogController");
const { Auth } = require("../Middlewares/AuthMiddleware");

const router = require("express").Router();

const path = require("path");
const multer = require("multer");
const { getPopular } = require("../Controllers/MainProductController");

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


router.route("/add").post(
  Auth,
  upload.fields([
    { name: "featuredImagePath", maxCount: 1 },
    { name: "authorImagePath", maxCount: 1 },
  ]),
  addBlog
);

router.route("/get-all").get(getBlogs);
router.route("/get-drafts").get(getDrafts);
router.route("/get-trash").get(getTrashed);
router.route("/get-latest").get(getLatest);
router.route("/get-latest-by-categories").post(getLatestByCategories);
router.route("/get-blog-length").get(getBlogsLength);
router.route("/get-categories").get(getCategories);
router.route("/update-blog-count/:id").post(updateCount);
router.route("/get-blog/:id").get(getBlogPost);
router.route("/get-popular").get(getPopularBlogs);
router.route("/get-blogs-count").get(getPostCountByStatus);
router.route("/get-by-category/:categoryName").get(getBlogsByCategory);
router.route("/change-status").post(changeStatus);
router.route("/search").get(searchItems);
router.route("/get-blog-by-biomarker/:biomarkerId").get(getBlogByBiomarker);

router.route("/delete/:id").delete(Auth, deleteBlogs);
router.route("/permenant-delete/:id").delete(Auth, deletePermBlogs);

router.route("/update/:id").post(
  Auth,
  upload.fields([
    { name: "featuredImagePath", maxCount: 1 },
    { name: "authorImagePath", maxCount: 1 },
  ]),
  updateBlog
);

module.exports = router;
