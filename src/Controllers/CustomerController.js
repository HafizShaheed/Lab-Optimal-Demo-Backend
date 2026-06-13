const { hashPassword, comparePassword } = require("../Helpers/Hash");
const db = require("../../models");
const { getOTP, generateRandomPassword } = require("../Helpers/otpGenerator");
const { Op } = require("sequelize");
const schedule = require("node-schedule");
const {
  accountActive,
  accountInactive,
  verificationEmail,
  emailChange,
  welcomeEmail
} = require("../Mailers/Mail");

const Customer = db.Customer;
const Order = db.Order;
const MainProduct = db.MainProducts;
const BuildProduct = db.BuildProducts;
const Connection = db.Connection
const Biomarkers = db.Biomarkers
const Admin = db.User;
const MainProductTest = db.MainProductTest;
const BuildProductTest = db.BuildProductTest;
const Recommendations = db.Recommendations;
const FavoriteVitals = db.FavoriteVitals;

const Practitioner = db.Practitioner;
const Units = db.Units
const Notification = db.Notification
const Favorites = db.Favorites
const MainProducts = db.MainProducts;
const BuildProducts = db.BuildProducts
const SuggestedTest = db.SuggestedTest
const MainProductResult = db.MainProductResult
const BuildProductResult = db.BuildProductResult

const LifeStyle = db.Lifestyle

const addCustomer = async (req, res) => {
  try {
    let {
      firstName,
      lastName,
      email,
      password,
      gender,
      dob,
      state,
      city,
      address,
      zip,
      phone,
      source,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !password ||
      !email ||
      !phone ||
      !gender ||
      !state ||
      !city ||
      !zip ||
      !source ||
      !address ||
      !dob
    ) {
      return res
        .status(400)
        .send({ message: "Kindly fill all the required fields" });
    }
    let user = await Admin.findOne({ where: { email: email } });

    if (user) {
      return res.status(400).send({ message: "Email already registered" });
    } else {
      user = await Practitioner.findOne({ where: { email: email, isDeleted: false } });

      if (user) {
        return res.status(400).send({ message: "Email already registered" });
      }
      else {
        user = await Customer.findOne({ where: { email: email, isDeleted: false } })
        if (user) {
          return res.status(400).send({ message: "Email already registered" });
        }
      }
    }

    const otp = getOTP();

    verificationEmail(email, otp);

    password = await hashPassword(password);

    const data = await Customer.create({
      firstName: firstName,
      lastName: lastName,
      email: email,
      password: password,
      gender: gender,
      dob: dob,
      state: state,
      city: city,
      address: address,
      zip: zip,
      mobile: phone,
      source: source,
      roleId: 3,
      isDeleted: false,
      otp: otp
    });

    res.status(201).send({ message: "Customer Has Been Created", userId: data.id, });
  } catch (err) {
    console.log(err);

    if (err.errors) {
      console.log(err.errors);

      if (err.errors[0].validatorKey === "not_unique") {
        return res.status(400).send({ message: "Email already exists" });
      }
    }

    res.status(500).send({ message: "Customer Not Created", err });
  }
};


const addCustomerOrderAndResult = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    let {
      firstName,
      lastName,
      email,
      gender,
      dob,
      state,
      city,
      address,
      zip,
      phone,
      products,
      collectionDate,
      summary,
      results,
      abnormal,
      desirable,
      productName,
      atRisk,
    } = req.body;

    password = generateRandomPassword(8)

    // Validate customer data
    if (!firstName || !lastName || !password || !email || !phone || !gender || !state || !city || !zip || !address || !dob || !products || !collectionDate || !summary || !results || !Array.isArray(results) || (abnormal !== 0 && !abnormal) || (desirable !== 0 && !desirable)) {
      await t.rollback();
      return res.status(400).json({ error: "Invalid input data" });
    }

    // Create a new customer
    const customer = await Customer.create({
      firstName,
      lastName,
      email,
      password: await hashPassword(password),
      gender,
      dob,
      state,
      city,
      address,
      zip,
      mobile: phone,
      roleId: 3,
      isDeleted: false
    }, { transaction: t });

    let customerId = customer.id;

    const inv = generateInvoiceNumber(customerId)

    const order = await Order.create({
      customerId: customer.id,
      status: "COMPLETED",
      invoiceNumber: inv
    }, { transaction: t });

    for (const product of products) {

      const isMainProduct = product.id < 5000000;
      const productTestModel = isMainProduct ? MainProductTest : BuildProductTest;

      // Create ProductTest entry
      const productTest = await productTestModel.create({
        orderId: order.id,
        customerId: customer.id,
        [isMainProduct ? 'mainProductId' : 'buildProductId']: product.id,
        CollectionDate: collectionDate,
        Summary: summary,
        Abnormal: abnormal,
        Desirable: desirable,
        AtRisk: atRisk
      }, { transaction: t });

      // Create ProductResult entries for each result
      for (const result of results) {
        const { testPanelID, biomarkerID, result: biomarkerResult, finalResultPercentage: resultPerc, optMinPercenatge: optimalMinPerc, optMaxPercentage: optimalMaxPerc, biomarkerName, status } = result;

        // Validate result data
        if (!biomarkerID || biomarkerResult === undefined || (isMainProduct && !testPanelID)) {
          await t.rollback();
          return res.status(400).json({ error: "Invalid result data" });
        }

        // Determine the result model (MainProductResult or BuildProductResult)
        const productResultModel = isMainProduct ? MainProductResult : BuildProductResult;

        const resultData = {
          [isMainProduct ? 'MainProductTestID' : 'BuildProductTestID']: productTest.id,
          OrderID: order.id,
          ProductID: product.id,
          TestPanelID: isMainProduct ? testPanelID : null, // Include TestPanelID only for MainProduct
          BiomarkerID: biomarkerID,
          Result: biomarkerResult,
          optimalMaxPerc,
          optimalMinPerc,
          resultPerc,
          biomarkerName,
          customerId: customer.id,
          status
        };

        await productResultModel.create(resultData, { transaction: t });
      }
    }


    // Update the status of the order
    if (isMainProduct) {
      await db.MainProductOrders.update({ status: 'DELIVERED' }, { where: { orderId: order.id, mainProductId: product.id } });
    } else {
      await db.BuildProductOrders.update({ status: 'DELIVERED' }, { where: { orderId: order.id, buildProductId: product.id } });
    }

    await t.commit();
    return res.status(200).json({ message: "Order and results added successfully" });
  } catch (error) {
    console.error(error);
    await t.rollback();
    return res.status(500).json({ error: "Internal Server Error", error });
  }
};


const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).send({ message: "All Fields Are Required" });
    }

    const data = await Customer.findOne({
      where: {
        email: email,
        isDeleted: false
      },
    });

    if (!data) {
      return res.status(404).send({ message: "Account Not Found" })
    }

    const { firstName } = data;

    let status;

    if (otp == data?.otp) {
      status = await Customer.update(
        {
          isVerified: 1,
          otp: null, // Set to null instead of an empty string
        },
        {
          where: {
            email: email,
            isDeleted: false,
            otp: { [Op.not]: null }, // Fix the condition here
          },
        }
      );

      welcomeEmail(email, firstName)
    } else {
      return res.status(400).send({ message: "Invalid code entered. Please check and try again" });
    }

    return res.status(200).send({ data: status });
  } catch (err) {
    return res.status(500).send({ message: "Invalid Error Occurred" });
  }
};


const otpResend = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).send({ message: "All Fields Are Required" });
    }

    let data = await Customer.findOne({
      where: {
        email: email,
        isVerified: 0,
      },
    });

    if (!data) {
      data = await Practitioner.findOne({
        where: {
          email: email,
          isVerified: 0,
        },
      });


      if (!data) {
        return res.status(404).send({ message: "Account Not Found" })
      }

      const otp = getOTP(); // Assuming getOTP() is defined and returns OTP

      if (!otp) {
        return res.status(400).send({ message: "OTP not generated" });
      }

      // Send OTP via email
      verificationEmail(email, otp); // Assuming verificationEmail() sends OTP via email

      // Update OTP in database
      await Practitioner.update(
        {
          otp: otp
        },
        {
          where: {
            email: email,
          },
        }
      );

      return res.status(200).send({ message: "success" });

    }

    // Generate OTP
    const otp = getOTP(); // Assuming getOTP() is defined and returns OTP

    if (!otp) {
      return res.status(400).send({ message: "OTP not generated" });
    }

    // Send OTP via email
    verificationEmail(email, otp); // Assuming verificationEmail() sends OTP via email

    // Update OTP in database
    const RegenerateOtp = await Customer.update(
      {
        otp: otp
      },
      {
        where: {
          email: email,
        },
      }
    );

    return res.status(200).send({ message: "success" });
  } catch (err) {
    return res.status(500).send({ message: "Invalid Error Occurred" });
  }
};

const deleteUnverifiedRecords = async () => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 30 * 60 * 1000); // Changed to 5 minutes

    const unverifiedCustomer = await Customer.findAll({
      where: {
        isVerified: false, // Assuming isVerified is initially set to null
        createdAt: {
          [Op.lte]: fiveMinutesAgo,
        },
      },
    });

    for (const customer of unverifiedCustomer) {
      await customer.destroy();
      console.log(`Unverified record deleted for email: ${customer.email}`);
    }
  } catch (error) {
    console.error("Error deleting unverified records:", error);
  }
};
const job = schedule.scheduleJob("*/30 * * * *", deleteUnverifiedRecords); // Run every 5 minutes


console.log(job);

// Helper function to get month name
const getMonthName = (monthIndex) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return months[monthIndex];
};

const getCustomers = async (req, res) => {
  try {
    const data = await Customer.findAll({
      attributes: {
        exclude: ['password', 'otp', 'createdAt', 'updatedAt', 'roleId'],
      },
      where: {
        isVerified: true,
        isDeleted: false,
      },
      order: [
        ['createdAt', 'DESC'] // Ordering by createdAt column in descending order
      ]
    });

    res.status(200).send({ data: data });
  } catch (err) {

    res.status(500).send({ message: "Error Occured" });
  }
};

const getCustomerByID = async (req, res) => {
  if (req.user.role != 3 && req.user.role != 1 && req.user.role != 4 && req.user.role != 5) {
    return res.status(401).send({ message: "Unauthorized" })
  }

  const { id } = req.params;

  try {
    let customerData = await Customer.findOne({
      where: { id: id, isDeleted: false, }
    })

    if (!customerData) {
      return res.status(404).send({
        message: "Customer data not found"
      })
    }

    const updatedCustomer = {
      id: customerData.id,
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      email: customerData.email,
      gender: customerData.gender,
      dob: customerData.dob,
      address: customerData.address,
      city: customerData.city,
      state: customerData.state,
      zip: customerData.zip,
      mobile: customerData.mobile,
      receiveNotification: customerData.receiveNotification,
      createdAt: customerData.createdAt,

    }

    return res.status(200).send({
      message: "Customer data retrieved successfully.",
      customer: updatedCustomer,
    })

  }
  catch (err) {
    console.log(err)
  }
}


const deleteCustomer = async (req, res) => {
  const { id, password } = req.body;

  if (!id || !password) {
    return res.status(400).send({ message: "All fields are required" });
  }

  try {
    if (req.user.role != 3) {
      return res.status(401).send({ message: "Unauthorized" });
    }

    const data = await Customer.findOne({ where: { id: id } });

    if (data) {
      let status = await comparePassword(password, data.password);

      if (status) {
        await Notification.destroy({ where: { practitionerEmail: data?.email } })
        status = await Customer.update({ isDeleted: true }, { where: { id: id } });

        return res.status(200).send({ message: "Customer Deleted" });
      } else {
        return res.status(400).send({ message: "Invalid email or password." });
      }
    } else {
      return res.status(400).send({ message: "Email not found" });
    }
  } catch (err) {
    if (err?.name === "SequelizeForeignKeyConstraintError") {
      return res
        .status(405)
        .send({ message: "Error occured due to foreign key issue" });
    }
    return res.status(500).send("Internal Server Error")
  }
};

const changeNotification = async (req, res) => {
  const { id, status } = req.body;

  console.log(id, status);

  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }
  if (!id) {
    return res
      .status(400)
      .send({ message: "Notification Status & Email Required" });
  }

  if (status === null) {
    status = true;
  }

  try {
    const data = await Customer.update(
      { receiveNotification: status },
      { where: { id: id, isDeleted: false, } }
    );

    console.log(data);

    if (data[0] === 0) {
      return res.status(404).send({ message: "Email not found" });
    }

    return res.status(200).send({ message: "Status Updated" });
  } catch (err) {
    return res.status(500).send({ message: "Server Error" });
  }
};

const updateEmail = async (req, res) => {
  let { email, newEmail, password } = req.body;

  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  if (!email || !newEmail || !password) {
    return res.status(400).send({ message: "Provide all the details" });
  }

  let check = await Admin.findOne({ where: { email: newEmail } });

  if (check) {
    return res.status(400).send({ message: "Email already exists" });
  } else {
    check = await Practitioner.findOne({ where: { email: newEmail, isDeleted: false, } });

    if (check) {
      return res.status(400).send({ message: "Email already registered" });
    }
  }

  try {
    let data = await Customer.findOne({ where: { email: email, isDeleted: false, } });

    const name = data?.firstName

    if (!data) {
      return res.status(400).send({ message: "Email not found" });
    }
    else {
      const newData = await Customer.findOne({
        where: {
          email: newEmail, isDeleted: false
        }
      })

      if (newData) {
        return res.status(400).send({ message: "New Email already exists" })
      }

    }

    const status = await comparePassword(password, data.password);

    if (status) {
      data = await Customer.update(
        { email: newEmail },
        { where: { email: email, isDeleted: false, } }
      );

      if (data[0] === 0) {
        return res.status(400).send({ message: "Email not changed" });
      }

      emailChange(newEmail, name);

      return res.status(200).send({ message: "Email changed Successfully" });
    } else {
      return res.status(400).send({ message: "Password is incorrect" });
    }
  } catch (err) {
    console.log(err);

    if (err.errors) {
      if (err.errors[0].validatorKey === "not_unique") {
        return res.status(400).send({ message: "Email already exists" });
      }
    }
    return res.status(500).send({ message: "Error Occured" });
  }
};

const updatePassword = async (req, res) => {
  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  let { id, currentPassword, newPassword } = req.body;

  if (!id || !currentPassword || !newPassword) {
    return res.status(400).send({ message: "Provide all the details" });
  }

  try {
    let data = await Customer.findOne({ where: { id: id, isDeleted: false, } });

    if (!data) {
      return res.status(400).send({ message: "id not found" });
    }

    const status = await comparePassword(currentPassword, data.password);

    if (status) {
      newPassword = await hashPassword(newPassword);
    } else {
      return res.status(400).send({ message: "Password is incorrect" });
    }

    data = await Customer.update(
      { password: newPassword },
      { where: { id: id, isDeleted: false, } }
    );

    if (data[0] === 0) {
      return res
        .status(400)
        .send({ message: "Error Occured while updating the password" });
    }

    return res.status(200).send({ message: "Password Updated" });
  } catch (err) {
    return res.status(500).send({ message: "Error Occured" });
  }
};

const updateCustomer = async (req, res) => {
  if (req.user.role != 3 && req.user.role != 1) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  try {
    const {
      id,
      firstName,
      lastName,
      gender,
      dob,
      address,
      state,
      city,
      mobile,
      email,
      zip,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !gender ||
      !dob ||
      !address ||
      !state ||
      !city ||
      !mobile ||
      !email ||
      !zip
    ) {
      return res.status(400).send({ message: "All  fields are required" });
    }

    const data = await Customer.update(
      {
        firstName: firstName,
        lastName: lastName,
        gender: gender,
        dob: dob,
        address: address,
        state: state,
        city: city,
        mobile: mobile,
        zip: zip
      },
      { where: { id: id, isDeleted: false, } }
    );

    if (data[0] === 0) {
      return res.status(400).send({ message: "Email not found" });
    }

    return res.status(200).send({ message: "Profile Updated Successfully" });
  } catch (err) {
   
    return res.status(500).send({ message: "Server Error" });
  }
};

const updateProfileImage = async (req, res) => {
  const display_picture =
    req.files && req.files["display_picture"]
      ? req.files["display_picture"][0].filename
      : null;

  const { email } = req.body;

  console.log(email, "nehehehe");

  if (!display_picture || !email) {
    return res.status(400).send({ message: "Image is required" });
  }

  try {
    const data = await Customer.update(
      { imagePath: display_picture },
      { where: { email: email, isDeleted: false, } }
    );

    if (data[0] == 0) {
      return res.status(400).send({ message: "EMAIL NOT FOUND" });
    }

    return res.status(200).send({ message: "Image updated succesfully" });
  } catch (err) {
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

const changeStatus = async (req, res) => {
  if (req.user.role != 1 && req.user.role != 4 && req.user.role != 5) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const { email, status } = req.body;

  if (!email || !status) {
    return res.status(400).send({ message: "All fields are required" });
  }

  try {
    const customer = await Customer.findOne({
      where: { email: email, isDeleted: false, },
      attributes: ["firstName", "receiveNotifications", "status"],
    });

    if (!customer) {
      return res.status(404).send({ message: "Customer not found" });
    }

    await Customer.update({ status: status }, { where: { email: email, isDeleted: false, } });

    if (customer?.receiveNotifications) {
      let notificationMessage;
      switch (status) {

        case "ACTIVE":
          notificationMessage = `We are pleased to inform you that your account has been successfully activated.`
          break;
        case "INACTIVE":
          notificationMessage = `We regret to inform you that your account has been deactivated. If you have any questions or need assistance, please contact our support team. Thank you!`
          break;
        default:
          notificationMessage = `New customer status change notification`
      }

      const testing = await Notification.create({
        activity: `${notificationMessage}`,
        practitionerEmail: email,
      });

      if (status === "ACTIVE") {
        try {
          accountActive(email, customer?.firstName);
          console.log("Email sent successfully to:", email);
        } catch (error) {
          console.error("Error sending email:", error.message);
        }
      } else if (status === "INACTIVE") {
        try {
          accountInactive(email, customer?.firstName);
          console.log("Email sent successfully to:", email);
        } catch (error) {
          console.error("Error sending email:", error.message);
        }
      }
    }

    return res.status(200).send({ message: "Status updated successfully" });
  } catch (err) {
    console.error(err);
    if (err?.parent?.errno === 1265) {
      return res.status(404).send({ message: "Enum not found" });
    }
    return res.status(500).send({ message: "Internal Server Error", err });
  }
};

const getNumberOfMonthlyCustomersAndSourceCounts = async (req, res) => {
  try {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();

    const sources = [
      "Friend or family member",
      "Instagram",
      "Facebook",
      "Tik Tok",
      "Online advertisement",
      "Google search",
      "News article",
      "Influencer/Ambassador",
      "Other",
    ];

    // Generate an array of promises for each month for order and customer count
    const orderAndCustomerCountsPromises = Array.from({ length: 12 }, async (_, i) => {
      const firstDayOfMonth = new Date(currentYear, i, 1);
      const lastDayOfMonth = new Date(currentYear, i + 1, 0);

      const customerCount = await Customer.count({
        where: {
          isVerified: true,
          createdAt: {
            [Op.between]: [firstDayOfMonth, lastDayOfMonth]
          },
          isDeleted: false,
        }
      });

      const orderCount = await Order.count({
        where: {
          createdAt: {
            [Op.between]: [firstDayOfMonth, lastDayOfMonth]
          },
        }
      });

      return {
        month: new Date(currentYear, i, 1).toLocaleString('default', { month: 'long' }),
        CustomerMonthlyCount: customerCount,
        OrderMonthlyCount: orderCount,
      };
    });

    // Generate an array of promises for each month for products count
    const productsCountsPromises = Array.from({ length: 12 }, async (_, i) => {
      const firstDayOfMonth = new Date(currentYear, i, 1);
      const lastDayOfMonth = new Date(currentYear, i + 1, 0);

      const mainProductCount = await MainProduct.count({
        where: {
          createdAt: {
            [Op.between]: [firstDayOfMonth, lastDayOfMonth]
          },
          isDeleted: false
        }
      });

      const buildProductCount = await BuildProduct.count({
        where: {
          createdAt: {
            [Op.between]: [firstDayOfMonth, lastDayOfMonth]
          },
          isDeleted: false

        }
      });

      return {
        month: new Date(currentYear, i, 1).toLocaleString('default', { month: 'long' }),
        MainProductMonthlyCount: mainProductCount,
        BuildProductMonthlyCount: buildProductCount
      };
    });

    // Generate an array of promises for each source
    const countsPromises = sources.map(async (source) => {
      const customerCount = await Customer.count({
        where: {
          source: source,
        },
      });

      const practitionerCount = await Practitioner.count({
        where: {
          source: source,
          isDeleted: false
        },
      });

      return {
        source: source,
        customerCount: customerCount,
        practitionerCount: practitionerCount,
      };
    });

    // Execute all promises concurrently
    const orderAndCustomerCounts = await Promise.all(orderAndCustomerCountsPromises);
    const productsCounts = await Promise.all(productsCountsPromises);
    const countsPractitionerAndCustomerSource = await Promise.all(countsPromises);

    res.status(200).send({
      orderandcustermcount: orderAndCustomerCounts,
      productsCount: productsCounts,
      countsPractitionerAndCustomerSource: countsPractitionerAndCustomerSource,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Error Occurred" });
  }
};

const getCustomersForPractitioner = async (req, res) => {
  try {
    const practitionerId = req.params.practitionerId; // Assuming you get practitionerId from request parameters

    // Find all customers who are not already connected with the given practitioner
    const data = await Customer.findAll({
      attributes: ['firstName', 'lastName', 'email', 'mobile', 'id'],
      where: {
        isVerified: true,
        isDeleted: false,
      },
      order: [
        ['createdAt', 'DESC']
      ],
      include: [
        {
          model: Connection,
          as: 'connections',
          where: { practitionerId: practitionerId },
          required: false // Use left join to include customers not connected with the practitioner
        }
      ],
      having: { '$connections.id$': null } // Filter out customers who have no connection with the practitioner
    });

    res.status(200).send({ data });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Error Occurred" });
  }
};

const getPendingConnectionsForCustomer = async (req, res) => {
  try {
    const customerId = req.params.customerId; // Assuming you get customerId from request parameters

    // Find all connections where the customer is involved and the status is 'pending'
    const pendingConnections = await Connection.findAll({
      where: {
        customerId: customerId,
        status: 'pending'
      },
      include: [
        {
          model: Practitioner, // Assuming you have a Practitioner model
          attributes: ['firstName', 'lastName', 'id', 'ahrpa', 'email'
          ] // Include practitioner details if needed
        }
      ]
    });

    res.status(200).json({ success: true, pendingConnections });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error Occurred" });
  }
};

const changeStatusConnection = async (req, res) => {
  try {
    const { practitionerId, customerId, status } = req.body;

    const data = await Connection.update(
      { status: status }, // Update the status
      {
        where: {
          practitionerId: practitionerId,
          customerId: customerId
        }
      }
    );

    if (data[0] === 0) {
      return res.status(400).send({ message: "Error Occured" })
    }

    if (status === "accepted" || status === "declined") {
      const pract = await Practitioner.findOne({
        where: { id: practitionerId },
        attributes: ['email']
      });

      const cust = await Customer.findOne({
        where: { id: customerId },
        attributes: ['firstName', 'lastName']
      });



      await Notification.create({
        activity: `${cust?.firstName} ${cust?.lastName} ${status === "accepted" ? "accepted" : "declined"} your connection request.`,
        practitionerEmail: pract?.email
      })
    }

    return res.status(200).send({ message: "Practitioner Status Updated" })
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error Occurred" });
  }
};

const deleteConnection = async (req, res) => {
  try {
    const { practitionerId, customerId } = req.body;

    const data = await Connection.destroy({
      where: {
        practitionerId: practitionerId,
        customerId: customerId
      }
    })

    if (data[0] === 0) {
      return res.status(400).send({ message: "Error Occured" })
    }

    return res.status(200).send({ message: "Connection Removed" })
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error Occurred" });
  }
};


const getAccepted = async (req, res) => {
  try {
    const customerId = req.params.customerId; // Assuming you get customerId from request parameters

    // Find all connections where the customer is involved and the status is 'pending'
    const acceptedPractitioners = await Connection.findAll({
      where: {
        customerId: customerId,
        status: 'accepted'
      },
      include: [
        {
          model: Practitioner, // Assuming you have a Practitioner model
          attributes: ['firstName', 'lastName', 'id', 'ahrpa', 'email'] // Include practitioner details if needed
        }
      ]
    });

    res.status(200).json({ success: true, acceptedPractitioners });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error Occurred" });
  }
};

const getDeclined = async (req, res) => {
  try {
    const customerId = req.params.customerId; // Assuming you get customerId from request parameters

    // Find all connections where the customer is involved and the status is 'pending'
    const declinedPractitioners = await Connection.findAll({
      where: {
        customerId: customerId,
        status: 'declined'
      },
      include: [
        {
          model: Practitioner, // Assuming you have a Practitioner model
          attributes: ['firstName', 'lastName', 'id', 'ahrpa', 'email'] // Include practitioner details if needed
        }
      ]
    });

    res.status(200).json({ success: true, declinedPractitioners });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error Occurred" });
  }
};

const getSuggestedTestsForCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;

    // Find the customer
    const customer = await Customer.findByPk(customerId);

    if (!customer) {
      return res.status(404).send({ error: 'Customer not found' });
    }

    // Find suggested tests for the customer
    const suggestedTests = await SuggestedTest.findAll({
      where: {
        customerId: customerId,
        status: 'PENDING' // Filter suggested tests with status 'PENDING'
      },
      include: [
        { model: MainProducts, as: 'mainProduct', attributes: ['id', 'name', 'regularPrice', 'salePrice'] },
        { model: BuildProducts, as: 'buildProduct', attributes: ['id', 'name', 'regularPrice', 'salePrice'] },
        { model: Practitioner, as: 'Practitioner', attributes: ['id', 'firstName', 'lastName'] }
      ]
    });

    return res.status(200).send({ data: suggestedTests });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

const addToCart = async (req, res) => {
  try {
    const { TestStatus, practitionerId, productId, customerId, productName } = req.body;
    const status = await SuggestedTest.update(
      { status: TestStatus === "purchased" ? "PURCHASED" : "DELETED" },
      {
        where: {
          practitionerId,
          customerId,
          [Op.or]: [
            { mainProductId: productId },
            { buildProductId: productId }
          ]
        },
      }
    );

    // Check if any rows were affected (updated)
    if (status[0] > 0) {
      if (TestStatus === "purchased" || TestStatus === "deleted") {
        const pract = await Practitioner.findOne({
          where: { id: practitionerId },
          attributes: ['email']
        });

        const cust = await Customer.findOne({
          where: { id: customerId },
          attributes: ['firstName', 'lastName']
        });

        await Notification.create({
          // activity: `${cust?.firstName} ${cust?.lastName} has ${TestStatus === "purchased" ? "purchased" : "deleted"} your suggested test.`,
          activity: `Your suggested test "${productName}" has been ${TestStatus === "purchased" ? "added to cart" : "deleted"} by ${cust?.firstName} ${cust?.lastName}.`,
          practitionerEmail: pract?.email
        })

        return res.status(200).json({ success: true, message: "Updated successfully" });
      }
    } else {
      return res.status(404).json({ error: "No matching records found for update" });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const readConnections = async (req, res) => {
  try {
    const { customerId } = req.params;

    const status = await Connection.update(
      { isRead: true },
      { where: { customerId: customerId } }
    );

    if (status[0] === 0) {
      return res.status(400).send({ success: false })
    }
    return res.status(200).send({ success: true })
  }
  catch (err) {
    return res.status(500).send({ message: "Internal Server Error" })
  }
}

const readSuggestions = async (req, res) => {
  try {
    const { customerId } = req.params;

    const status = await SuggestedTest.update(
      { isRead: true },
      { where: { customerId: customerId } }
    );

    if (status[0] === 0) {
      return res.status(400).send({ success: false })
    }
    return res.status(200).send({ success: true })
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Internal Server Error" })
  }
}


// const getVitals = async (req, res) => {
//   try {
//     const { customerId } = req.params;

//     // Find biomarkers marked as vitals
//     const vitalBiomarkers = await Biomarkers.findAll({
//       where: {
//         vitals: true,
//       },
//       attributes: ['id', 'name'],
//     });

//     // Extract ids of vital biomarkers
//     const vitalBiomarkerIds = vitalBiomarkers.map(biomarker => biomarker.id);

//     // Find the latest test results for vital biomarkers from main product
//     const mainProductResults = await MainProductResult.findAll({
//       where: {
//         BiomarkerID: {
//           [Op.in]: vitalBiomarkerIds,
//         },
//         customerId: customerId,
//       },
//       include: [{
//         model: Biomarkers,
//         as: 'biomarker',
//         attributes: ['id', 'name'],
//         include: [{
//           model: Units,
//           as: 'units',
//           attributes: ['unit']
//         }]
//       }],
//       order: [['createdAt', 'DESC']],
//     });

//     // Find the latest test results for vital biomarkers from build product
//     const buildProductResults = await BuildProductResult.findAll({
//       where: {
//         BiomarkerID: {
//           [Op.in]: vitalBiomarkerIds,
//         },
//         customerId: customerId,
//       },
//       include: [{
//         model: Biomarkers,
//         as: 'biomarker',
//         attributes: ['id', 'name'],
//         include: [{
//           model: Units,
//           as: 'units',
//           attributes: ['unit']
//         }]
//       }],
//       order: [['createdAt', 'DESC']],
//     });

//     // Combine main product and build product results
//     const allResults = mainProductResults.concat(buildProductResults);

//     // Initialize a map to store the latest result for each biomarker
//     const latestResultsMap = new Map();

//     // Iterate through all results to find the latest result for each biomarker
//     for (const result of allResults) {
//       const biomarkerId = result.biomarker.id;
//       if (!latestResultsMap.has(biomarkerId)) {
//         latestResultsMap.set(biomarkerId, result);
//       }
//     }

//     // Extract the latest result for each biomarker
//     const latestTestResults = Array.from(latestResultsMap.values());

//     console.log(latestTestResults);

//     // Format the data
//     const formattedData = latestTestResults.map(result => ({
//       id: result.biomarker.id,
//       name: result.biomarker.name,
//       resultValue: result.Result,
//       status: result.status,
//       unit: result.biomarker.units.unit,
//       createdAt: result.createdAt,
//       optimalMinPerc: result.optimalMinPerc,
//       optimalMaxPerc: result.optimalMaxPerc,
//       resultPerc: result.resultPerc,
//     }));

//     return res.status(200).send({ success: true, data: formattedData });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).send({ success: false, message: "Error Occurred", });
//   }
// };


const getVitals = async (req, res) => {
  try {
    const { customerId } = req.params;

    const data = await LifeStyle.findOne({
      where: {
        customerId: customerId
      }
    })


    return res.status(200).send({ data: data })
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "error occured" })
  }
}

const getTestedBiomarkers = async (req, res) => {
  const { customerId } = req.params;
  try {
    // Fetch biomarkers with heartScore true
    const biomarkers = await Biomarkers.findAll({
      where: {
        vitals: false
      }
    });

    const biomarkerIds = biomarkers.map(b => b.id);

    // Fetch details of tested biomarkers for main product
    const mainProductTestedBiomarkers = await MainProductResult.findAll({
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId
      },
      include: [{
        model: Biomarkers,
        as: 'biomarker',
        attributes: ['id', 'name'],
        include: [
          {
            model: Units,
            as: 'units',
            attributes: ['unit']
          }
        ]
      }],
      order: [['createdAt', 'DESC']], // Sort by createdAt in descending order
    });

    // Fetch details of tested biomarkers for build product
    const buildProductTestedBiomarkers = await BuildProductResult.findAll({
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId
      },
      include: [{
        model: Biomarkers,
        as: 'biomarker',
        attributes: ['id', 'name'],
        include: [
          {
            model: Units,
            as: 'units',
            attributes: ['unit']
          }
        ]
      }],
      order: [['createdAt', 'DESC']], // Sort by createdAt in descending order
    });

    // Merge and format the biomarkers
    const mergedBiomarkers = mergeBiomarkers(mainProductTestedBiomarkers, buildProductTestedBiomarkers);


    return res.status(200).send({
      testedBiomarkers: mergedBiomarkers
    });
  } catch (err) {
    console.error(err, "pugug");
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

function mergeBiomarkers(mainProductBiomarkers, buildProductBiomarkers) {
  const mergedBiomarkers = new Map();

  // Combine main product and build product biomarkers
  const allBiomarkers = mainProductBiomarkers.concat(buildProductBiomarkers);

  // Sort biomarkers by createdAt in descending order
  allBiomarkers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Add biomarkers to the map, ensuring that only the most recent result for each biomarker is included
  for (const biomarker of allBiomarkers) {
    const id = biomarker.biomarker.id;
    const biomarkerName = biomarker.biomarker.name;
    const unit = biomarker.biomarker.units.unit;
    const optimalMinPerc = biomarker.optimalMinPerc;
    const optimalMaxPerc = biomarker.optimalMaxPerc;
    const resultPerc = biomarker.resultPerc;
    if (!mergedBiomarkers.has(biomarkerName)) {
      mergedBiomarkers.set(biomarkerName, { result: biomarker.Result, unit, status: biomarker.status, optimalMinPerc, optimalMaxPerc, resultPerc, createdAt: biomarker.createdAt, id });
    }
  }



  // Convert map to array of objects with name, result, unit, status, and createdAt
  return Array.from(mergedBiomarkers, ([name, { result, unit, status, optimalMinPerc, optimalMaxPerc, resultPerc, createdAt, id }]) => ({ name, result, unit, status, optimalMinPerc, optimalMaxPerc, resultPerc, createdAt, id }));
}


const getBiomarkerById = async (req, res) => {
  try {
    const { biomarkerID, customerID } = req.params;

    // Validate input data
    if (!biomarkerID || !customerID) {
      return res.status(400).json({ error: "Biomarker ID and Customer ID are required" });
    }

    // Fetch history of MainProductResults for the given biomarker and customer
    const mainProductResults = await db.MainProductResult.findAll({
      where: { BiomarkerID: biomarkerID, customerId: customerID },
      include: [
        {
          model: db.MainProductTest,
          as: 'mainProductTest',
          include: [
            {
              model: db.Order,
              as: 'order',
            },
          ],
        },
        {
          model: db.MainProducts,
          as: 'mainProduct',
        },
      ],
    });

    // Fetch history of BuildProductResults for the given biomarker and customer
    const buildProductResults = await db.BuildProductResult.findAll({
      where: { BiomarkerID: biomarkerID, customerId: customerID },
      include: [
        {
          model: db.BuildProductTest,
          as: 'buildProductTest',
          include: [
            {
              model: db.Order,
              as: 'order',
            },
          ],
        },
        {
          model: db.BuildProducts,
          as: 'buildProduct',
        },
      ],
    });

    // Combine the results
    const allResults = [...mainProductResults, ...buildProductResults];

    const biomarker = await Biomarkers.findOne({
      where: {
        id: biomarkerID
      },
      attributes: ['id', 'name', 'description', 'male_desc', 'female_desc', 'deviation', 'test_Testosterone', 'specialist', 'recommendation', 'methods_Increase', 'methods_Decrease', 'references'],
      include: [{
        model: Units,
        as: "units",
        attributes: ['unit']
      }]
    })

    // Group the results by month and year
    const groupedResults = {};
    allResults.forEach(result => {
      let date;
      if (result.mainProductTest) {
        date = new Date(result.mainProductTest.createdAt);
      } else if (result.buildProductTest) {
        date = new Date(result.buildProductTest.createdAt);
      }
      const yearMonth = `${date.getFullYear()}-${date.getMonth() + 1}`;
      const formattedDate = `${date.getDate()} ${getMonthName(date.getMonth())} ${date.getFullYear()}`; // Format date as desired
      if (!groupedResults[yearMonth]) {
        groupedResults[yearMonth] = [];
      }
      groupedResults[yearMonth].push({ result: result.Result, createdAt: formattedDate });
    });

    const lastKeys = Object.keys(groupedResults).slice(-10);

    // Extract the corresponding values for the last 10 keys
    const last10Results = lastKeys.reduce((acc, key) => {
      acc[key] = groupedResults[key];
      return acc;
    }, {});

    return res.status(200).json({ history: last10Results, biomarker });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error", error });
  }
};


const getStatuses = async (req, res) => {
  const { customerId } = req.params;
  try {
    // Fetch biomarkers with heartScore true
    const biomarkers = await Biomarkers.findAll();

    const biomarkerIds = biomarkers.map(b => b.id);

    // Fetch details of tested biomarkers for main product
    const mainProductTestedBiomarkers = await MainProductResult.findAll({
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId
      },
      include: [{
        model: Biomarkers,
        as: 'biomarker',
        attributes: ['name'],
        include: [
          {
            model: Units,
            as: 'units',
            attributes: ['unit']
          }
        ]
      }],
      order: [['createdAt', 'DESC']], // Sort by createdAt in descending order
    });

    // Fetch details of tested biomarkers for build product
    const buildProductTestedBiomarkers = await BuildProductResult.findAll({
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId
      },
      include: [{
        model: Biomarkers,
        as: 'biomarker',
        attributes: ['name'],
        include: [
          {
            model: Units,
            as: 'units',
            attributes: ['unit']
          }
        ]
      }],
      order: [['createdAt', 'DESC']], // Sort by createdAt in descending order
    });

    // Merge and format the biomarkers
    const mergedBiomarkers = calculateStatus(mainProductTestedBiomarkers, buildProductTestedBiomarkers);

    return res.status(200).send({
      statuses: mergedBiomarkers
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

function calculateStatus(mainProductBiomarkers, buildProductBiomarkers) {
  const mergedBiomarkers = new Map();

  // Combine main product and build product biomarkers
  const allBiomarkers = mainProductBiomarkers.concat(buildProductBiomarkers);

  // Sort biomarkers by createdAt in descending order
  allBiomarkers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Initialize counters
  let atRiskCount = 0;
  let abnormalCount = 0;
  let desirableCount = 0;

  // Add biomarkers to the map, ensuring that only the most recent result for each biomarker is included
  for (const biomarker of allBiomarkers) {
    const biomarkerName = biomarker.biomarker.name;
    const unit = biomarker.biomarker.units.unit;
    if (!mergedBiomarkers.has(biomarkerName)) {
      mergedBiomarkers.set(biomarkerName, { result: biomarker.Result, unit, status: biomarker.status, createdAt: biomarker.createdAt });
    }
  }

  // Convert map to array of objects with name, result, unit, status, and createdAt
  const mergedBiomarkersArray = Array.from(mergedBiomarkers, ([name, { result, unit, status, createdAt }]) => ({ name, result, unit, status, createdAt }));

  //i want to calculate here from mergedBiomarkersArray

  mergedBiomarkersArray.forEach(biomarker => {
    // Increment corresponding counter based on status
    switch (biomarker.status) {
      case 'atRisk':
        atRiskCount++;
        break;
      case 'abnormal':
        abnormalCount++;
        break;
      case 'desirable':
        desirableCount++;
        break;
      default:
        // Do nothing for other statuses
        break;
    }
  });

  // Return merged biomarkers array and counts object
  return {
    statusCounts: {
      atRisk: atRiskCount,
      abnormal: abnormalCount,
      desirable: desirableCount
    }
  };
}


async function addToFavorites(req, res) {
  try {
    const action = req.params.action;

    if (action === 'add') {
      const { customerId, biomarkerId } = req.body;

      const existingFavorite = await Favorites.findOne({
        where: {
          customerId: customerId,
          biomarkerId: biomarkerId
        }
      });

      if (existingFavorite) {
        await existingFavorite.destroy();
        return res.status(200).send({ success: true, message: "Favorite removed" });
      } else {
        await Favorites.create({
          customerId: customerId,
          biomarkerId: biomarkerId
        });
        return res.status(200).send({ success: true, message: "Favorite added" });
      }
    } else if (action === 'vital') {
      const { customerId, biomarkerId } = req.body;

      const existingFavorite = await FavoriteVitals.findOne({
        where: {
          customerId: customerId,
          vitalArray: biomarkerId
        }
      });

      if (existingFavorite) {
        await existingFavorite.destroy();
        return res.status(200).send({ success: true, message: "Vital Favorite removed" });
      } else {
        await FavoriteVitals.create({
          customerId: customerId,
          vitalArray: biomarkerId
        });

        return res.status(200).send({ success: true, message: "Vital added to favorites" });
      }
    } else {
      return res.status(400).send({ success: false, message: "Invalid action" });
    }
  } catch (error) {
    console.error('Error adding/removing from favorites:', error);
    return res.status(500).send({ success: false, message: "Error occurred" });
  }
}


const fetchFavorites = async (req, res) => {
  try {
    const { customerId } = req.params;

    // Fetch favorites for the given customer ID
    const favorites = await Favorites.findAll({
      where: {
        customerId: customerId
      }
    });
    const favoriteIds = favorites.map(favorite => favorite.biomarkerId);

    const favoriteVitals = await FavoriteVitals.findAll({
      where: {
        customerId: customerId
      }
    });
    const favoriteVitalsIds = favoriteVitals.map(favorite => favorite.vitalArray);


    return res.status(200).send({ data: favoriteIds , dataVitals :favoriteVitalsIds });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
}

const calculateRatio = async (req, res) => {
  try {

    const { customerId, biomarkerId } = req.params
    // 1. Retrieve the customer's gender and age based on the provided customer ID.
    const customer = await Customer.findByPk(customerId);
    if (!customer) {
      return res.status(400).send({ message: "No such customer exists" })
    }

    const { gender, dob } = customer;

    // 2. Determine the age group based on the customer's age.
    const age = calculateAge(dob);
    const ageGroup = getAgeGroup(age);

    console.log(calculateBirthYear(ageGroup.maxAge), calculateBirthYear(ageGroup.minAge));

    // 3. Query the database to find all males in the age group of 19-49.
    const startBirthYear = new Date(calculateBirthYear(ageGroup.maxAge), 0); // Start of birth year
    const endBirthYear = new Date(calculateBirthYear(ageGroup.minAge), 11, 31); // End of birth year

    const males = await Customer.findAll({
      where: {
        gender: gender,
        dob: {
          [Op.between]: [startBirthYear, endBirthYear]
        },
        id: {
          [Op.ne]: customerId // Exclude the given customerId
        }
      }
    });

    // 4. For each male in the age group, retrieve the most recent test result for the specified biomarker.
    let statusCounts = {
      atRisk: 0,
      abnormal: 0,
      desirable: 0
    };

    for (const male of males) {
      const recentResult = await getRecentTestResult(male.id, biomarkerId);
      if (recentResult) {
        // 5. Calculate the counts of biomarkers with different statuses (atRisk, abnormal, desirable) among the selected males.
        switch (recentResult.status) {
          case 'atRisk':
            statusCounts.atRisk++;
            break;
          case 'abnormal':
            statusCounts.abnormal++;
            break;
          case 'desirable':
            statusCounts.desirable++;
            break;
          default:
            break;
        }
      }
    }

    const abnormalPercentage = (statusCounts.abnormal / (statusCounts.abnormal + statusCounts.atRisk + statusCounts.desirable)) * 100
    const desirablePercentage = (statusCounts.desirable / (statusCounts.abnormal + statusCounts.atRisk + statusCounts.desirable)) * 100
    const atRiskPercentage = (statusCounts.atRisk / (statusCounts.abnormal + statusCounts.atRisk + statusCounts.desirable)) * 100

    // 6. Return the counts for each status.
    return res.status(200).send({ data: { abnormalPercentage, desirablePercentage, atRiskPercentage } })
  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: "Error Occured" })
  }
};

// Helper function to calculate age
const calculateAge = (dob) => {
  const diff = Date.now() - new Date(dob).getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

// Helper function to calculate birth year based on age
const calculateBirthYear = (age) => {
  const currentYear = new Date().getFullYear();
  return currentYear - age;
};

// Helper function to determine age group based on age
const getAgeGroup = (age) => {
  if (age <= 18) {
    return { minAge: 0, maxAge: 18 };
  } else if (age >= 19 && age <= 49) {
    return { minAge: 19, maxAge: 49 };
  } else {
    return { minAge: 50, maxAge: Number.MAX_SAFE_INTEGER };
  }
};

// Function to get the most recent test result for the specified biomarker for a given customer
const getRecentTestResult = async (customerId, biomarkerId) => {
  try {
    // Find all test results for the specified biomarker and customer
    const mainResults = await MainProductResult.findAll({
      where: {
        customerId,
        BiomarkerID: biomarkerId
      }
    });

    const buildResults = await BuildProductResult.findAll({
      where: {
        customerId,
        BiomarkerID: biomarkerId
      }
    });

    // Concatenate main and build results
    const allResults = mainResults.concat(buildResults);

    // Sort results by createdAt in descending order
    allResults.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Return the most recent result or null if no results are found
    return allResults.length > 0 ? allResults[0] : null;
  } catch (error) {
    console.error(error);
    throw new Error('Error retrieving recent test result');
  }
};

const calculateNotification = async (req, res) => {
  try {
    const { customerId } = req.params;

    let data = await Connection.findAll({
      where: {
        customerId: customerId,
        isRead: false
      }
    })

    const pendingConnections = data?.length;

    data = await SuggestedTest.findAll({
      where: {
        customerId: customerId,
        isRead: false
      }
    })

    const pendingTests = data?.length;

    return res.status(200).send({ pendingConnections, pendingTests, success: true })
  }
  catch (err) {
    console.log(err);

    return res.status(500).send({ message: "Error Occured", success: false })
  }
}

const fetchTest = async (req, res) => {
  try {
    const { productName } = req.params;

    let data = await MainProduct.findOne({
      where: {
        name: productName,
        isDeleted: false
      },
      include: [
        {
          model: db.TestPanel,
          as: "testPanels",
          include: [{ model: db.Biomarkers, as: "biomarkers" }],
        },
        { model: db.Links, as: "links" },
        { model: db.ProductCategories, as: "productCategories" },
        { model: db.TestType, as: "testType" },
      ],
    })

    if (!data) {
      data = await BuildProduct.findOne({
        where: {
          name: productName,
          isDeleted: false
        },
        include: [
          {
            model: db.Biomarkers,
            as: "biomarkers",
            attributes: ["id", "name", "description"], // Adjust the attributes as needed
            through: {
              attributes: [], // To exclude any attributes from the intermediary table
            }
          },
        ],
      })

      if (!data) {
        return res.status(400).send({ message: "No Such Product Exists", success: false })
      }

      return res.status(200).send({ product: data, success: true })
    }
    else {
      return res.status(200).send({ product: data, success: true })
    }
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occured", success: false })
  }
}

module.exports = {
  changeStatus,
  addCustomer,
  getCustomers,
  getCustomerByID,
  deleteCustomer,
  changeNotification,
  updateEmail,
  updatePassword,
  updateCustomer,
  updateProfileImage,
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
};
