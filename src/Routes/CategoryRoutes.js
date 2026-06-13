const {
    addCategory, editCategory, getCategories, deleteCategory
  } = require("../Controllers/CategoryController");
  const { Auth } = require("../Middlewares/AuthMiddleware");
  
  const router = require("express").Router();
  
  router.route("/add").post(Auth, addCategory);
  
  router.route("/edit/:id").post(Auth, editCategory);
  
  router.route("/delete/:id").delete(Auth, deleteCategory);
  
  router.route("/get").get(getCategories);
  
  module.exports = router;
  