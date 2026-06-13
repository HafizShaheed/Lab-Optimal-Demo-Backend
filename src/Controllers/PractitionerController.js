const { hashPassword, comparePassword } = require("../Helpers/Hash");
const db = require("../../models");
const { getOTP } = require("../Helpers/otpGenerator");
const { Op } = require("sequelize");
const schedule = require("node-schedule");

const {
  accountActive,
  accountInactive,
  accountDeclined,
  verificationEmail,
  welcomeEmail,
} = require("../Mailers/Mail");

const Practitioner = db.Practitioner;
const Admin = db.User;
const Customer = db.Customer;
const Notification = db.Notification
const Connection = db.Connection
const BasicInfo = db.BasicInformation
const MainProductResult = db.MainProductResult
const BuildProductResult = db.BuildProductResult
const MainProductTest = db.MainProductTest
const BuildProductTest = db.BuildProductTest
const MainProducts = db.MainProducts;
const BuildProducts = db.BuildProducts;
const Order = db.Order
const Biomarker = db.Biomarkers
const MainProductOrders = db.MainProductOrders;
const BuildProductOrders = db.BuildProductOrders;
const SuggestedTest = db.SuggestedTest

const { sendMail, sendOTPEmail } = require("../Mailers/Mail");
const buildproductorders = require("../../models/buildproductorders");

const addUser = async (req, res) => {
  try {
    let {
      firstName,
      lastName,
      email,
      password,
      ahrpa,
      clinicalName,
      emergencyPhone,
      address1,
      address2,
      state,
      city,
      zip,
      roleId,
      source,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !password ||
      !email ||
      !emergencyPhone ||
      !address1 ||
      !state ||
      !city ||
      !zip ||
      !source
    ) {
      return res
        .status(400)
        .send({ message: "Kindly fill all the required fields" });
    }

    let user = await Admin.findOne({ where: { email: email } });

    if (user) {
      return res.status(400).send({ message: "Email already registered" });
    } else {
      user = await Customer.findOne({ where: { email: email, isDeleted: false } });

      if (user) {
        return res.status(400).send({ message: "Email already registered" });
      }
      else {
        user = await Practitioner.findOne({ where: { email: email, isDeleted: false } });

        if (user) {
          return res.status(400).send({ message: "Email already registered", user })
        }
      }
    }

    password = await hashPassword(password);

    const otp = getOTP();

    verificationEmail(email, otp, firstName);

    const data = await Practitioner.create({
      firstName: firstName,
      lastName: lastName,
      email: email,
      password: password,
      ahrpa: ahrpa,
      clinicalName: clinicalName,
      emergencyNumber: emergencyPhone,
      postalAddress1: address1,
      address2,
      source: source,
      state: state,
      city: city,
      zip: zip,
      roleId: roleId,
      otp: otp,
      isDeleted: false,
    });

    res
      .status(201)
      .send({ message: "Practitioner Has Been Created", data: data });
  } catch (err) {
    console.log(err);

    if (err.errors) {
      console.log(err.errors);

      if (err.errors[0].validatorKey === "not_unique") {
        return res.status(400).send({ message: "Email already exists" });
      }
    }

    res.status(401).send({ message: "User Not Created", err });
  }
};

const sendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).send({ message: "Email is required" });
    }

    const data = await Practitioner.findOne({ where: { email: email, isDeleted: false } });

    if (data) {
      const otp = getOTP();

      await Practitioner.update({ otp: otp }, { where: { email: email, isDeleted: false } });

      // Call the sendOTPEmail function to send the OTP via email
      sendOTPEmail(email, otp);

      return res.status(200).send({ message: `Email sent to ${email}` });
    } else {

      const data = await Customer.findOne({ where: { email: email, isDeleted: false } });

      if (data) {
        const otp = getOTP();

        await Customer.update({ otp: otp }, { where: { email: email, isDeleted: false } });

        // Call the sendOTPEmail function to send the OTP via email
        await sendOTPEmail(email, otp);

        return res.status(200).send({ message: `Email sent to ${email}` });
      }


      return res
        .status(404)
        .send({ message: "Email not found. Please check and try again." });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res
      .status(400)
      .send({ message: "Kindly provide valid email and otp" });
  }

  try {
    let data = await Practitioner.findOne({
      where: { email: email, isDeleted: false },
      attributes: ["otp"],
    });

    if (!data) {

      data = await Customer.findOne({
        where: { email: email, isDeleted: false },
        attributes: ["otp"],
      });

      if (!data) {

        return res
          .status(404)
          .send({ message: "Email not found. Please check and try again." });
      }

      if (data.otp == otp) {
        return res.status(200).send({ message: "OTP VERIFIED" });
      }

      return res.status(400).send({ message: "Invalid code entered. Please check and try again" });
    }

    if (data.otp == otp) {
      return res.status(200).send({ message: "OTP VERIFIED" });
    }

    return res.status(400).send({ message: "Invalid code entered. Please check and try again" });
  } catch (err) {
    return res.status(500).send({ message: "Error Occured" });
  }
};

const newPassword = async (req, res) => {
  let { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send({ message: "Email & Password are required" });
  }

  try {
    password = await hashPassword(password);

    // Check if the email exists in the Practitioner table
    let data = await Practitioner.update(
      { password: password },
      { where: { email: email, isDeleted: false } }
    );

    if (data[0] === 0) {
      // If email doesn't exist in Practitioner table, search in Customer table
      data = await Customer.update(
        { password: password },
        { where: { email: email } }
      );

      if (data[0] === 0) {
        return res.status(400).send({ message: "Email not found" });
      }
    }

    return res.status(200).send({ message: "Password changed successfully" });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occurred" });
  }
};

const updateUnverifiedOTP = async (model) => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const unverifiedRecords = await model.findAll({
      where: {
        otp: {
          [Op.ne]: null,
        },
        createdAt: {
          [Op.lte]: fiveMinutesAgo,
        },
      },
    });

    for (const record of unverifiedRecords) {
      await record.update({ otp: null });
      console.log(`OTP reset for ${model.name} with email: ${record.email}`);
    }
  } catch (error) {
    console.error(`Error updating OTP for unverified ${model.name} records:`, error);
  }
};

const job1 = schedule.scheduleJob("*/5 * * * *", () => {
  updateUnverifiedOTP(Practitioner); // Update for Practitioner
  updateUnverifiedOTP(Customer); // Update for Customer
});

const getPractitioners = async (req, res) => {
  try {
    const data = await Practitioner.findAll({
      where: {

        isDeleted: false,
      },
    });


    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);

    res.status(500).send({ message: "Error Occured" });
  }
};

const getPractitionerById = async (req, res) => {
  try {
    const id = req.params.id;

    const data = await Practitioner.findOne({
      where: {
        id: id,
        isDeleted: false,
      },
      attributes: [
        "firstName",
        "lastName",
        "ahrpa",
        "email",
        "clinicalName",
        "postalAddress1",
        "address2",
        "state",
        "city",
        "zip",
        "receiveNotification",
        "source"
      ],
    });


    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);

    res.status(500).send({ message: "Error Occured" });
  }
};

const getPendingPractitioners = async (req, res) => {
  try {
    const data = await Practitioner.findAll({
      where: {
        status: "PENDING",
        isVerified: true,
        isDeleted: false,
      },
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "emergencyNumber",
        "status",
        "isRead"
      ],
      order: [["id", "DESC"]],
    });


    res.status(200).send({ data: data });
  } catch (err) {
    console.error(err); // Changed console.log to console.error

    res.status(500).send({ message: "Error Occurred" });
  }
};

const getApprovedPractitioners = async (req, res) => {
  try {
    const data = await Practitioner.findAll({
      where: {
        isDeleted: false,
        status: {
          [Op.or]: ["ACTIVE", "INACTIVE"],
        },
      },
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "emergencyNumber",
        "status",
      ],
      order: [["id", "DESC"]],
    });


    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);

    res.status(500).send({ message: "Error Occured" });
  }
};

const getApprovedConnectedPractitioners = async (req, res) => {
  try {
    const { id } = req.params;

    const data = await Connection.findAll({
      where: {
        customerId: id,
        status: "accepted"
      },
      include: [{
        model: Practitioner,
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "emergencyNumber",
          "status",
        ],
      },]
    })

    // const data = await Practitioner.findAll({
    //   where: {
    //     isDeleted: false,
    //     status: {
    //       [Op.or]: ["ACTIVE", "INACTIVE"],
    //     },
    //   },
    // attributes: [
    //   "id",
    //   "firstName",
    //   "lastName",
    //   "email",
    //   "emergencyNumber",
    //   "status",
    // ],
    //   order: [["id", "DESC"]],
    // });


    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);

    res.status(500).send({ message: "Error Occured" });
  }
};

const getDeclinedPractitioners = async (req, res) => {
  try {
    const data = await Practitioner.findAll({
      where: {
        isDeleted: false,
        status: "DECLINED",
      },
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "emergencyNumber",
        "status",
      ],
      order: [["id", "DESC"]],
    });


    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);

    res.status(500).send({ message: "Error Occured" });
  }
};

const getActivePractitioners = async (req, res) => {
  try {
    const data = await Practitioner.findAll({
      where: {
        status: "ACTIVE",
      },
    });


    res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);

    res.status(500).send({ message: "Error Occured" });
  }
};

const changeNotification = async (req, res) => {
  const { id, status } = req.body;


  if (req.user.role != 2) {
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
    const data = await Practitioner.update(
      { receiveNotification: status },
      { where: { id: id } }
    );


    if (data[0] === 0) {
      return res.status(404).send({ message: "This user not found" });
    }

    return res.status(200).send({ message: "Status Updated" });
  } catch (err) {
    return res.status(500).send({ message: "Server Error" });
  }
};

const updatePassword = async (req, res) => {
  if (req.user.role != 2) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  let { id, currentPassword, newPassword } = req.body;

  if (!id || !currentPassword || !newPassword) {
    return res.status(400).send({ message: "Provide all the details" });
  }

  try {
    let data = await Practitioner.findOne({ where: { id: id } });

    if (!data) {
      return res.status(400).send({ message: "Account not found" });
    }

    const status = await comparePassword(currentPassword, data.password);

    if (status) {
      newPassword = await hashPassword(newPassword);
    } else {
      return res.status(400).send({ message: "Password is incorrect" });
    }

    data = await Practitioner.update(
      { password: newPassword },
      { where: { id: id } }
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

const updateEmail = async (req, res) => {
  let { email, newEmail, password, id } = req.body;

  if (req.user.role != 2) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  if (!email || !newEmail || !password) {
    return res.status(400).send({ message: "Provide all the details" });
  }

  let check = await Admin.findOne({ where: { email: newEmail } });

  if (check) {
    return res.status(400).send({ message: "Email already exists" });
  } else {
    check = await Customer.findOne({ where: { email: newEmail, isDeleted: false } });

    if (check) {
      return res.status(400).send({ message: "Email already registered" });
    }
  }

  try {
    let data = await Practitioner.findOne({ where: { email: email, isDeleted: false } });

    if (!data) {
      return res.status(400).send({ message: "Email not found" });
    }
    else {
      const newData = await Practitioner.findOne({ where: { email: newEmail, isDeleted: false } })

      if (newData) {
        return res.status(400).send({ message: "New Email already exists" })
      }
    }

    const status = await comparePassword(password, data.password);

    if (status) {
      data = await Practitioner.update(
        { email: newEmail },
        { where: { id: id } }
      );

      if (data[0] === 0) {
        return res.status(400).send({ message: "Email not changed" });
      }

      data = await Notification.update(
        { practitionerEmail: newEmail },
        { where: { practitionerEmail: email } }
      );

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

const deletePractitioner = async (req, res) => {
  if (req.user.role != 1 && req.user.role != 4) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const id = req.params.id;

  if (!id) {
    return res.status(400).send({ message: "Record not found" });
  }
  try {

    let data = await Practitioner.findOne({ where: { id: id } })

    const status = await Practitioner.update({ isDeleted: true }, { where: { id: id } });
    await Notification.destroy({ where: { practitionerEmail: data?.email } });

    if (status === 0) {

      return res
        .status(400)
        .send({ message: "Error occured in deleting practitioner" });
    }

    return res
      .status(200)
      .send({ message: "Practitioner Deleted Successfully" });
  } catch (err) {
    console.log(err);
    if (err?.name === "SequelizeForeignKeyConstraintError") {
      return res
        .status(405)
        .send({ message: "Error occured due to foreign key issue" });
    }
    return res.status(500).send("Internal Server Error")
  }
};

const updatePractitioner = async (req, res) => {
  if (req.user.role != 2 && req.user.role != 1 && req.user.role != 4) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  try {
    const {
      firstName,
      lastName,
      ahrpa,
      clinicalName,
      address1,
      state,
      city,
      zip,
      email,
      id,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !ahrpa ||
      !clinicalName ||
      !address1 ||
      !state ||
      !city ||
      !zip ||
      !email ||
      !id
    ) {
      return res.status(400).send({ message: "All  fields are required" });
    }

    const profile = await Practitioner.findOne({ where: { id: id } });

    const data = await Practitioner.update(
      {
        firstName: firstName,
        lastName: lastName,
        ahrpa: ahrpa,
        clinicalName: clinicalName,
        postalAddress1: address1,
        state: state,
        city: city,
        zip: zip,
        status: profile?.status === "DECLINED" ? "PENDING" : profile?.status,
      },
      { where: { id: id } }
    );

    if (data[0] === 0) {
      return res.status(400).send({ message: "Email not found" });
    }

    return res.status(200).send({ message: "Profile Updated Successfully" });
  } catch (err) {
    return res.status(500).send({ message: "Server Error" });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).send({ message: "All Fields Are Required" });
    }

    const data = await Practitioner.findOne({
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
      status = await Practitioner.update(
        {
          isVerified: 1,
          otp: null, // Set to null instead of an empty string
        },
        {
          where: {
            email: email,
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

const deleteUnverifiedRecords = async (model) => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);

    const unverifiedRecords = await model.findAll({
      where: {
        isVerified: false,
        createdAt: {
          [Op.lte]: fiveMinutesAgo,
        },
      },
    });

    for (const record of unverifiedRecords) {
      await record.destroy();
      console.log(`Unverified record deleted for ${model.name} with email: ${record.email}`);
    }
  } catch (error) {
    console.error(`Error deleting unverified ${model.name} records:`, error);
  }
};

const job = schedule.scheduleJob("*/30 * * * *", () => {
  deleteUnverifiedRecords(Practitioner); // Delete for Practitioner
  deleteUnverifiedRecords(Customer); // Delete for Customer
});

console.log(
  "Scheduled task set to run every 10 minutes to delete unverified practitioner records."
);
console.log(job);

const updateStatus = async (req, res) => {
  const { email, status } = req.body;

  if (req.user.role != 1 && req.user.role != 4) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  if (!email || !status) {
    return res.status(400).send({ message: "Email & Status are required" });
  }

  try {
    const data = await Practitioner.update(
      { status: status },
      { where: { email: email, isDeleted: false } }
    );

    const details = await Practitioner.findOne({
      where: { email: email, isDeleted: false },
      attributes: ["firstName", "receiveNotification"],
    });

    if (data[0] === 1) {

      if (details?.receiveNotification) {
        let notificationMessage;
        switch (status) {
          case "ACTIVE":
            notificationMessage = `We are pleased to inform you that your account has been successfully activated.`
            break;
          case "INACTIVE":
            notificationMessage = `We regret to inform you that your account has been deactivated. If you have any questions or need assistance, please contact our support team. Thank you!`
            break;
          default:
            notificationMessage = `New practitioner status change notification`
        }

        const testing = await Notification.create({
          activity: `${notificationMessage}`,
          practitionerEmail: email,
        });


        if (status === "ACTIVE") {
          try {
            accountActive(email, details?.firstName);
            console.log("Email sent successfully to:", email);
          } catch (error) {
            console.error("Error sending email:", error.message);
          }
        } else if (status === "INACTIVE") {
          try {
            accountInactive(email, details?.firstName);
            console.log("Email sent successfully to:", email);
          } catch (error) {
            console.error("Error sending email:", error.message);
          }
        } else if (status === "DECLINED") {
          try {
            accountDeclined(email, details?.firstName);
            console.log("Email sent successfully to:", email);
          } catch (error) {
            console.error("Error sending email:", error.message);
          }
        }
      }


      return res.status(200).send({ message: "Status Updated" });
    }
    return res.status(400).send({ message: "Email not found" });
  } catch (err) {
    if (err.message) {
      if (err.parent && err.parent.errno === 1265) {
        return res.status(400).send({ message: "Invalid ENUM" });
      }
    }

    console.error("Server Error:", err);
    return res.status(500).send({ message: "Server Error" });
  }
};

async function getStatusValues(req, res) {
  try {
    const statusValues = Practitioner.rawAttributes.status.values;
    return res.status(200).send({ data: statusValues });
  } catch (error) {
    return res.status(500).send({ message: "Error Occured" });
  }
}

const DeleteSelf = async (req, res) => {
  if (req.user.role != 2) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const { id, password } = req.body;

  if (!id) {
    return res.status(400).send({ message: "ID is required" });
  }
  try {
    let data = await Practitioner.findOne({ where: { id: id, isDeleted: false, } });

    if (!data) {
      return res.status(400).send({ message: "Account not found" });
    }

    let status = await comparePassword(password, data.password);

    if (status) {
      await Notification.destroy({ where: { practitionerEmail: data?.email } });
      status = await Practitioner.update({ isDeleted: true }, { where: { id: id } });

    } else {
      return res.status(400).send({ message: "Password is incorrect" });
    }

    if (status === 0) {
      return res
        .status(400)
        .send({ message: "Error occured in deleting practitioner" });
    }

    return res
      .status(200)
      .send({ message: "Practitioner Deleted Successfully" });
  } catch (err) {
    console.log(err);
    if (err?.name === "SequelizeForeignKeyConstraintError") {
      return res
        .status(405)
        .send({ message: "Error occured due to foreign key issue" });
    }
    return res.status(500).send("Internal Server Error")
  }
};

const getNotificationsByEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required in the request body' });
    }

    // Fetch notifications
    const notifications = await Notification.findAll({
      where: { practitionerEmail: email },
      order: [['createdAt', 'DESC']], // Order by createdAt in descending order
    });



    return res.status(200).json({ notifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return res.status(500).json({ message: 'Server Error' });
  }
};

const changeRead = async (req, res) => {
  try {
    const { email } = req.body

    await Notification.update(
      { isRead: true },
      {
        where: { practitionerEmail: email, isRead: false },
      }
    );

    return res.status(200).send({ message: "Updated" })
  }
  catch (err) {
    console.log(err);

    return res.status(500).send({ message: "Error Occured" })
  }
}

const changeSeenPractitioner = async (req, res) => {
  try {
    await Practitioner.update(
      { isRead: true },
      {
        where: { isRead: false, isDeleted: false, },
      }
    );

    return res.status(200).send({ message: "Updated" })
  }
  catch (err) {
    console.log(err);

    return res.status(500).send({ message: "Error Occured" })
  }
}

const getProfilesByName = async (req, res) => {
  try {
    const { name } = req.query;

    // Search for customers whose firstName or lastName matches the provided name (case-insensitive)
    const customers = await Customer.findAll({
      attributes: ['firstName', 'lastName', 'id', 'email'],
      where: {
        [Op.or]: [
          { firstName: { [Op.like]: `%${name}%` } },
          { lastName: { [Op.like]: `%${name}%` } }
        ]
      },
    });

    // Transform the data to have 'value' as the key
    const transformedCustomers = customers.map(customer => ({
      value: `${customer.firstName} ${customer.lastName}`, // Combine firstName and lastName
      email: customer.email,
      id: customer.id
      // You can include other attributes here if needed
    }));

    return res.status(200).json({ success: true, customers: transformedCustomers });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const buildConnection = async (req, res) => {
  try {
    const { practitionerId, practitionerName, customerName, customerEmail, phoneNumber } = req.body;
    const customer = await Customer.findOne({
      where: {
        [Op.and]: [
          { firstName: customerName.split(' ')[0] },
          { lastName: customerName.split(' ')[1] },
          { email: customerEmail },
          { mobile: phoneNumber }
        ]
      }
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: "No Profile Found" });
    }

    const connection = await Connection.create({
      customerId: customer.id,
      practitionerId,
      status: 'pending'
    });

    await Notification.create({ activity: `You have a new practitioner request from ${practitionerName}.`, practitionerEmail: customerEmail })


    return res.status(201).json({ success: true, connection });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getConnected = async (req, res) => {
  try {
    const practitionerId = req.params.practitionerId; // Assuming you get customerId from request parameters

    // Find all connections where the customer is involved and the status is 'pending'
    const acceptedCustomers = await Connection.findAll({
      where: {
        practitionerId: practitionerId,
        status: 'accepted'
      },
      include: [
        {
          model: Customer, // Assuming you have a Practitioner model
          attributes: ['firstName', 'lastName', 'id', 'dob', 'email', 'gender'], // Include practitioner details if needed,

          include: [
            {
              model: BasicInfo,
              as: 'customer',
              attributes: ['age', 'height', 'weight']
            }
          ]
        }
      ]
    });

    res.status(200).json({ success: true, acceptedCustomers });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error Occurred" });
  }
};


const getTestResultsForPractitioner = async (req, res) => {
  try {
    const { practitionerId } = req.params;

    // Step 1: Find all the connections associated with the specific practitioner
    const connections = await Connection.findAll({
      where: { practitionerId, status: "accepted" },
      attributes: ['customerId'], // Select only customer IDs
    });


    // Step 2: Extract customer IDs from the connections
    const customerIds = connections.map(connection => connection.customerId);



    const mainTest = await MainProductTest.findAll({
      where: {
        customerId: customerIds,
        practitionerId: practitionerId
      },
      include: [
        {
          model: MainProductResult,
          as: 'mainProductResults'
        },
        {
          model: Customer,
          as: 'customer' // Include associated customer details
        },
        {
          model: MainProducts,
          as: 'mainProduct' // Include associated main product details
        },
        {
          model: Order, // Include the Order model
          as: 'order', // Use the correct alias for the association
          where: { practitionerView: true }, // Filter by practitionerView flag
          attributes: [] // Exclude other attributes from the Order model
        }

      ]
    })

    const buildTest = await BuildProductTest.findAll({
      where: {
        customerId: customerIds,
        practitionerId: practitionerId
      },
      include: [
        {
          model: BuildProductResult,
          as: 'BuildProductResults'
        },
        {
          model: Customer,
          as: 'customer' // Include associated customer details
        },
        {
          model: BuildProducts,
          as: 'buildProduct' // Include associated main product details
        },
        {
          model: Order, // Include the Order model
          as: 'order', // Use the correct alias for the association
          where: { practitionerView: true }, // Filter by practitionerView flag
          attributes: [] // Exclude other attributes from the Order model
        }

      ]
    })

    // Combine the results
    let result = [...mainTest, ...buildTest];

    // Sort the combined results by createdAt in descending order
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));


    return res.status(200).send({ status: true, data: result });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: "Server Error Occurred" });
  }
};

const getLatesTestResultsForPractitioner = async (req, res) => {
  try {
    const { practitionerId } = req.params;

    // Step 1: Find all the connections associated with the specific practitioner
    const connections = await Connection.findAll({
      where: { practitionerId, status: "accepted" },
      attributes: ['customerId'], // Select only customer IDs
    });


    // Step 2: Extract customer IDs from the connections
    const customerIds = connections.map(connection => connection.customerId);



    const mainTest = await MainProductTest.findAll({
      where: {
        customerId: customerIds,
        practitionerId: practitionerId
      },
      include: [
        {
          model: MainProductResult,
          as: 'mainProductResults'
        },
        {
          model: Customer,
          as: 'customer' // Include associated customer details
        },
        {
          model: MainProducts,
          as: 'mainProduct' // Include associated main product details
        },
        {
          model: Order, // Include the Order model
          as: 'order', // Use the correct alias for the association
          where: { practitionerView: true }, // Filter by practitionerView flag
          attributes: [] // Exclude other attributes from the Order model
        }

      ]
    })

    const buildTest = await BuildProductTest.findAll({
      where: {
        customerId: customerIds,
        practitionerId: practitionerId
      },
      include: [
        {
          model: BuildProductResult,
          as: 'BuildProductResults'
        },
        {
          model: Customer,
          as: 'customer' // Include associated customer details
        },
        {
          model: BuildProducts,
          as: 'buildProduct' // Include associated main product details
        },
        {
          model: Order, // Include the Order model
          as: 'order', // Use the correct alias for the association
          where: { practitionerView: true }, // Filter by practitionerView flag
          attributes: [] // Exclude other attributes from the Order model
        }

      ]
    })

    // Combine the results
    let result = [...mainTest, ...buildTest];

    // Sort the combined results by createdAt in descending order
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));


    let finalResult = result.slice(0, 6)

    return res.status(200).send({ status: true, data: finalResult });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: "Server Error Occurred" });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const data = await MainProducts.findAll({
      attributes: [
        'id', 'name', 'regularPrice', 'salePrice', 'shortDescription'
      ],
      include: [
        {
          model: db.TestPanel,
          as: "testPanels",
          include: [{ model: db.Biomarkers, as: "biomarkers" }],
        },
        { model: db.TestType, as: "testType" },
      ],
      where: {
        isDeleted: false
      }
    })

    const Build = await BuildProducts.findAll({
      include: [
        {
          model: Biomarker,
          as: "biomarkers",
          attributes: ["id", "name", "description"], // Adjust the attributes as needed
          through: {
            attributes: [], // To exclude any attributes from the intermediary table
          }
        },
      ],
      attributes: [
        "id",
        "name",
        "regularPrice",
        "salePrice",
        "sku",
        "testKit",
        "updatedAt",
      ],

      where: {
        isDeleted: false
      }
    })

    const result = [...data, ...Build]

    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).send({ data: result })
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error Occured" })
  }
}

const getConnectedOrders = async (req, res) => {
  try {
    const { practitionerId } = req.params;

    // Step 1: Find all the connections associated with the specific practitioner
    const connections = await Connection.findAll({
      where: { practitionerId, status: "accepted" },
      attributes: ['customerId'], // Select only customer IDs
    });

    // Step 2: Extract customer IDs from the connections
    const customerIds = connections.map(connection => connection.customerId);

    // Step 3: Find MainProductOrders associated with customerIds
    const mainProductOrders = await MainProductOrders.findAll({
      attributes: ['createdAt', 'itemPrice'],
      where: { customerId: customerIds, status: "PENDING", itemPrice: {[Op.not]: 0 }}, include: [
        {
          model: MainProducts,
          as: "mainProduct",
          attributes: ["name"], // Adjust the attributes as needed
        },
        {
          model: Customer,
          as: "customer",
          attributes: ['firstName', 'lastName', 'email']
        }
      ],
    });


    // Step 4: Find BuildProductOrders associated with customerIds
    const buildProductOrders = await BuildProductOrders.findAll({
      attributes: ['createdAt', 'itemPrice'],
      where: { customerId: customerIds, status: "PENDING" }, include: [
        {
          model: BuildProducts,
          as: "buildProduct",
          attributes: ["name"], // Adjust the attributes as needed
        },
        {
          model: Customer,
          as: "customer",
          attributes: ['firstName', 'lastName', 'email']
        }
      ],
    });

    const result = [...mainProductOrders, ...buildProductOrders]

    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).send({ data: result })

    // Now you have mainProductOrders and buildProductOrders associated with the customerIds

  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: "Server Error Occurred" });
  }
};
const suggestTest = async (req, res) => {
  let transaction;
  try {
    const { customerId, productIds, practitionerId, productNames, customerEmail } = req.body;

    // Start a transaction
    transaction = await db.sequelize.transaction();

    // Array to store products that are already suggested
    const alreadySuggestedProducts = [];

    // Check for existing suggestions for all products in the array
    for (const productId of productIds) {
      let productAttribute;
      if (productId > 499999) {
        productAttribute = 'buildProductId';
      } else {
        productAttribute = 'mainProductId';
      }

      // Check if the product is already suggested and is in pending status
      const existingSuggestedTest = await SuggestedTest.findOne({
        where: {
          [productAttribute]: productId,
          customerId: customerId,
          status: 'PENDING'
        },
        transaction
      });

      if (existingSuggestedTest) {
        // If product is already suggested, add it to the array and break the loop
        alreadySuggestedProducts.push(productId);
        break;
      }
    }

    // If any products are already suggested, return error and rollback transaction
    if (alreadySuggestedProducts.length > 0) {
      await transaction.rollback();
      return res.status(400).json({ message: "Products already suggested", productId: alreadySuggestedProducts[0] });
    }

    // Create suggestions for all products in the array
    for (let i = 0; i < productIds.length; i++) {
      let productAttribute;
      if (productIds[i] > 499999) {
        productAttribute = 'buildProductId';
      } else {
        productAttribute = 'mainProductId';
      }

      // Create a suggested test for each productId
      await SuggestedTest.create({
        customerId,
        [productAttribute]: productIds[i],
        practitionerId
      }, { transaction });

      const pract = await Practitioner.findOne({
        where: { id: practitionerId },
        attributes: ["firstName", "lastName"]
      })

      await Notification.create({
        activity: `Practitioner ${pract.firstName} ${pract.lastName} has suggested a new test: ${productNames[i]}`,
        practitionerEmail: customerEmail
      })

    }

    // Commit the transaction
    await transaction.commit();

    return res.status(201).send({ success: true });
  } catch (error) {
    // Rollback the transaction if it exists
    if (transaction) {
      await transaction.rollback();
    }
    console.log(error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

const countClientsAndTest = async (req, res) => {
  try {
    const { practitionerId } = req.params;

    const count = await SuggestedTest.count({
      where: {
        practitionerId: practitionerId
      }
    })

    const count2 = await Connection.count({
      where: {
        practitionerId: practitionerId,
        status: "accepted"
      }
    })

    return res.status(200).send({
      testSent: count,
      totalConnections: count2
    })
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Internal Server Error" })
  }
}

module.exports = {
  getTestResultsForPractitioner,
  getAllProducts,
  updatePractitioner,
  deletePractitioner,
  addUser,
  getPractitioners,
  sendOTP,
  verifyOTP,
  newPassword,
  changeNotification,
  updatePassword,
  updateEmail,
  updateStatus,
  getStatusValues,
  DeleteSelf,
  getDeclinedPractitioners,
  getPendingPractitioners,
  getPractitionerById,
  getApprovedPractitioners,
  verifyEmail,
  getNotificationsByEmail,
  changeRead,
  changeSeenPractitioner,
  getProfilesByName,
  buildConnection,
  getConnected,
  getLatesTestResultsForPractitioner,
  getConnectedOrders,
  suggestTest,
  countClientsAndTest,
  getApprovedConnectedPractitioners
};
