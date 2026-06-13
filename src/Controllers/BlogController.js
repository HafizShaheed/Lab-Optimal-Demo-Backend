const db = require("../../models");
const { Op } = require("sequelize");

const Blog = db.BlogPost;
const Category = db.Category; 
const BlogCategory = db.BlogCategory;
const Biomarker = db.Biomarkers;
const Product = db.MainProducts;
const ProductBuild = db.BuildProducts;
const BlogBiomarkers = db.BlogBiomarkers;

const addBlog = async (req, res) => {

  console.log(req.user.role);
  if (req.user.role != 1 && req.user.role != 4 && req.user.role != 5) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  try {
  let { title, content, categoryIds, authorName, status, biomarkerIds, authorDescription } = req.body;

  categoryIds = categoryIds?.split(",")
  biomarkerIds = biomarkerIds?.split(",")

  const data = await Blog.findAll({
    where: {
      title,
      isDeleted: false,
      status: ""
    }
  });

  if (data.length > 0) {
    return res.status(400).send({ message: "Blog with this title already exists" });
  }

  const featuredImagePath =
    req.files && req.files["featuredImagePath"]
      ? req.files["featuredImagePath"][0].filename
      : null;

  const authorImagePath =
    req.files && req.files["authorImagePath"]
      ? req.files["authorImagePath"][0].filename
      : null;

  const transaction = await db.sequelize.transaction();

    let newBlog = await Blog.create(
      {
        title,
        content,
        authorName,
        status,
        featuredImagePath,
        authorImagePath,
        authorDescription
      },
      { transaction }
    );


    // Associate categories with the blog post within the transaction
    const categories = await Category.findAll({
      where: { id: categoryIds }, // Assuming categoryIds is an array of category IDs
      transaction,
    });

    await newBlog.addCategories(categories, { transaction });

    // Associate biomarkers with the blog post within the transaction
    const biomarkers = await Biomarker.findAll({
      where: { id: biomarkerIds }, // Assuming biomarkerIds is an array of biomarker IDs
      transaction,
    });

    await newBlog.addBiomarkers(biomarkers, { transaction });

    // Commit the transaction
    await transaction.commit();

    return res
      .status(201)
      .send({ message: "Blog post added successfully", success: true });
  } catch (err) {
    console.error(err);

    // Rollback the transaction in case of an error
    await transaction.rollback();

    return res.status(500).send({ message: "Error Occurred", err });
  }
};

const getBlogs = async (req, res) => {
  try {
    const data = await Blog.findAll({
      include: [
        {
          model: Category,
          as: "categories",
          through: { attributes: [] }, // Exclude association table attributes
          attributes: ["id", "name"],
        },
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ['id', 'name']
        }
      ],
      order: [['id', 'DESC']],
      where: {
        isDeleted: false,
        status: "PUBLISH"
      }
    });

    return res.status(200).send({ data });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error", err });
  }
};

const getDrafts = async (req, res) => {
  try {
    const data = await Blog.findAll({
      include: [
        {
          model: Category,
          as: "categories",
          through: { attributes: [] }, // Exclude association table attributes
          attributes: ["id", "name"],
        },
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ['id', 'name']
        }
      ],
      order: [['id', 'DESC']],
      where: {
        isDeleted: false,
        status: "DRAFT"
      }
    });

    return res.status(200).send({ data });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

const getTrashed = async (req, res) => {
  try {
    const data = await Blog.findAll({
      include: [
        {
          model: Category,
          as: "categories",
          through: { attributes: [] }, // Exclude association table attributes
          attributes: ["id", "name"],
        },
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ['id', 'name']
        }
      ],
      order: [['id', 'DESC']],
      where: {
        isDeleted: false,
        status: "TRASH"
      }
    });

    return res.status(200).send({ data });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

const getBlogsLength = async (req, res) => {
  try {
    const data = await Blog.findAll({
      include: [
        {
          model: Category,
          as: "categories",
          through: { attributes: [] }, // Exclude association table attributes
          attributes: ["id", "name"],
        },
      ],
      order: [['id', 'DESC']],
    });

    const blogsLength = data.length;

    return res.status(200).send({ all: blogsLength });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

const deleteBlogs = async (req, res) => {
  try {
    const { id } = req.params;

    if(req.user.role == 5)
    {
      return res.status(401).send({message: "Unauthorized"})
    }

    const data = await Blog.update({ status: "TRASH" }, { where: { id: id } });

    if (data[0] == 0) {
      return res.status(400).send({ message: "Error occured" });
    } else {
      return res.status(200).send({ message: "Blog deleted" });
    }
  } catch (err) {
    return res.status(500).send({ message: "Internval Server Error" });
  }
};

const changeStatus = async (req, res) => {
  try {
    const { id, status } = req.body;

    const data = await Blog.update({ status: status }, { where: { id: id } });

    if (data[0] == 0) {
      return res.status(400).send({ message: "Error occured" });
    } else {
      return res.status(200).send({ message: "Blog restored in draft." });
    }
  } catch (err) {
    return res.status(500).send({ message: "Internval Server Error" });
  }
};

const deletePermBlogs = async (req, res) => {
  try {
    const { id } = req.params;

    if(req.user.role == 5)
    {
      return res.status(401).send({message: "Unauthorized"})
    }

    const data = await Blog.update({ isDeleted: true }, { where: { id: id } });

    if (data[0] == 0) {
      return res.status(400).send({ message: "Error occured" });
    } else {
      return res.status(200).send({ message: "Blog deleted" });
    }
  } catch (err) {
    return res.status(500).send({ message: "Internval Server Error" });
  }
};

const updateBlog = async (req, res) => {
  if (req.user.role != 1) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const { id } = req.params;
  let { title, content, categoryIds, authorName, status, biomarkerIds } = req.body;

  categoryIds = categoryIds?.split(",")
  biomarkerIds = biomarkerIds?.split(",")


  const existingBlog = await Blog.findByPk(id);
  if (!existingBlog) {
    return res.status(404).send({ message: "Blog not found" });
  }

  if (status !== "DRAFT") {
    const blogWithTitle = await Blog.findOne({
      where: {
        isDeleted: false,
        title: title,
        id: { [Op.not]: id } // Exclude the current blog post from the query
      }
    });

    if (blogWithTitle) {
      return res.status(400).send({ message: "Blog with this title already exists" });
    }
  }

  const transaction = await db.sequelize.transaction();

  try {
    // Update the blog post within the transaction
    await existingBlog.update(
      {
        title,
        content,
        authorName,
        status,
        featuredImagePath: req.files["featuredImagePath"] ? req.files["featuredImagePath"][0].filename : existingBlog.featuredImagePath,
        authorImagePath: req.files["authorImagePath"] ? req.files["authorImagePath"][0].filename : existingBlog.authorImagePath,
      },
      { transaction }
    );

    // Associate new categories with the updated blog post within the transaction
    if (categoryIds && categoryIds.length > 0) {
      const categories = await Category.findAll({
        where: { id: categoryIds },
        transaction,
      });

      await existingBlog.setCategories(categories, { transaction });
    }

    // Associate new biomarkers with the updated blog post within the transaction
    if (biomarkerIds && biomarkerIds.length > 0) {
      const biomarkers = await Biomarker.findAll({
        where: { id: biomarkerIds },
        transaction,
      });

      await existingBlog.setBiomarkers(biomarkers, { transaction });
    }

    // Commit the transaction
    await transaction.commit();

    return res.status(200).send({
      message: "Blog post updated successfully",
      success: true
    });
  } catch (err) {
    console.error(err);

    // Rollback the transaction in case of an error
    await transaction.rollback();

    return res.status(500).send({ message: "Error Occurred" });
  }
};

const getCategories = async (req, res) => {
  try {
    const data = await Category.findAll({})

    return res.status(200).send({ message: "Data Found", data: data })
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occured" })
  }
}

const updateCount = async (req, res) => {
  const { id } = req.params;
  try {
    const blogPost = await Blog.findByPk(id);

    if (!blogPost) {
      return res.status(404).json({ error: 'Blog post not found!' });
    }
    blogPost.count += 1;

    await blogPost.save();

    return res.status(200).json({ message: "Blog Post count updated successfully", blogPost });

  } catch (error) {
    console.error("Erorr Updating blog post count: ", error);
    return res.status(500).json({ error: 'Internal Server Error' });

  }
}

const getBlogPost = async (req, res) => {
  const { id } = req.params;

  try {
    const blogPost = await Blog.findByPk(id, {
      include: {
        model: Category,
        as: 'categories', 
        attributes: ['name'] 
      }
    });

    if (!blogPost) {
      return res.status(404).json({ error: 'Blog post not found' });
    }

    blogPost.count += 1;
    await blogPost.save();

    return res.status(200).json({ blogPost });
  } catch (error) {
    console.error('Error fetching and updating blog post:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

const getPopularBlogs = async (req, res) => {
  try {

    const popularBlogs = await Blog.findAll({
      order: [['count', 'DESC']],
      limit: 6,
      where: {
        isDeleted: false,
        status: 'PUBLISH'
      }
    });

    return res.status(200).json({ popularBlogs });
  } catch (error) {
    console.error('Error fetching popular blogs:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

const getBlogsByCategory = async (req, res) => {
  const { categoryName } = req.params;

  try {
    // Find the category by name
    const category = await Category.findOne({ where: { name: categoryName } });

    if (!category) {
      return res.status(404).send({ message: "Category not found" });
    }

    // Retrieve blog posts associated with the category
    const data = await Blog.findAll({
      include: [
        {
          model: Category,
          as: "categories",
          where: { name: categoryName }, // Filter by category name
          attributes: ["id", "name"],
        },
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ['id', 'name']
        }
      ],
      order: [['createdAt', 'DESC']], // Order by createdAt to get the latest blog posts
      where: {
        isDeleted: false,
        status: "PUBLISH"
      }
    });

    return res.status(200).send({ data });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error", err: err });
  }
};

const getPostCountByStatus = async (req, res) => {
  try {

    const publishedBlogPostCount = await Blog.count({
      where: {
        status: 'PUBLISH',
        isDeleted: 0
      }
    });

    const allBlogPostCount = await Blog.count();

    const draftBlogPostCount = await Blog.count({
      where: {
        status: 'DRAFT',
        isDeleted: 0
      }
    });


    const deletedBlogPostCount = await Blog.count({
      where: {
        status: "TRASH",
        isDeleted: 0
      }
    });

    return res.status(200).send({
      publishedBlogPostCount,
      draftBlogPostCount,
      deletedBlogPostCount,
      allBlogPostCount
    });

  } catch (error) {
    console.error('Error fetching blog post counts by status: ', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

const getLatest = async (req, res) => {
  try {
    const data = await Blog.findAll({
      include: [
        {
          model: Category,
          as: "categories",
          through: { attributes: [] }, // Exclude association table attributes
          attributes: ["id", "name"],
        },
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ['id', 'name']
        }
      ],
      order: [['createdAt', 'DESC']], // Order by createdAt to get the latest blog posts
      limit: 5, // Limit to retrieve only 5 blog posts
      where: {
        isDeleted: false,
        status: "PUBLISH"
      }
    });

    return res.status(200).send({ data });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

const getLatestByCategories = async (req, res) => {
  try {
    const { categoryArray } = req.body;
    if (!categoryArray || categoryArray.length === 0) {
      return res.status(400).json({ message: 'Invalid or empty categoryArray' });
    }
    const categories = await Category.findAll({
      where: {
        name: categoryArray
      },
      attributes: ['id'] 
    });

    const latestBlogs = await Blog.findAll({
      include: [{
        model: Category,
        as: 'categories',
        where: { id: categories.map(category => category.id) }, 
        attributes: [] 
      }],
      where: {
        status: 'PUBLISH',
        isDeleted: false
      },
      order: [['createdAt', 'DESC']], 
      limit: 6
    });

    return res.status(200).json({ latestBlogs });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

const searchItems = async (req, res) => {
  const { query } = req.query;

  try {
    const blogResults = await Blog.findAll({
      where: {
        title: {
          [Op.like]: `%${query}%`
        },
        status: {
          [Op.not]: 'DRAFT'
        }
      },
      include: {
        model: Category,
        as: 'categories',
        attributes: ['name']
      }
    });

    const productResults = await Product.findAll({
      where: {
        name: {
          [Op.like]: `%${query}%`
        }
      }
    });

    const buildProductResults = await ProductBuild.findAll({
      where: {
        name: {
          [Op.like]: `%${query}%`
        }
      }
    });

    res.json({
      success: true,
      message: "Search results",
      blogs: blogResults || [],
      products: productResults || [],
      buildProduct: buildProductResults || []
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error occurred during search" });
  }
};

const getBlogByBiomarker = async (req, res) => {
  try {
    const biomarkerId = req.params.biomarkerId;
    const blogs = await BlogBiomarkers.findAll({
      where: {
        biomarkerId: biomarkerId
      },
      include: [
        {
          model: Blog,
          as: 'blog',
          attributes: [ 'title', 'content', 'featuredImagePath', 'authorName', 'description', 'authorDescription', 'count', 'status']
        }
      ]
    });

    if (!blogs || blogs.length === 0) {
      return res.status(404).json({ message: "No blogs found for the given biomarkerId" });
    }

    // const formattedBlogs = blogs.map(blog => {
    //   return {
    //     id: blog?.blog?.id || ,
    //     title: blog.blog.title,
    //     content: blog.blog.content,
    //     featuredImagePath: blog.blog.featuredImagePath,
    //     authorName: blog.blog.authorName,
    //     description: blog.blog.description,
    //     authorDescription: blog.blog.authorDescription,
    //     count: blog.blog.count,
    //     status: blog.blog.status
    //   };
    // });

    return res.status(200).json(blogs);
  } catch (error) {
    console.error('Error retrieving blogs:', error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = { addBlog, getLatest, getLatestByCategories, changeStatus, getBlogs, getBlogsByCategory, getBlogsLength, deletePermBlogs, deleteBlogs, updateBlog, getCategories, updateCount, getBlogPost, getPopularBlogs, getTrashed, getPostCountByStatus, getDrafts, searchItems, getBlogByBiomarker };
