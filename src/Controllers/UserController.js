const { hashPassword, comparePassword } = require("../Helpers/Hash");
const { generateToken } = require("../Helpers/JWT");
const db = require("../../models");
const { CustomerCreate } = require("../Mailers/Mail");
const Sequelize = require("sequelize");

const User = db.User;
const Role = db.Roles;
const Practitioner = db.Practitioner;
const Customer = db.Customer;
const Connection = db.Connection

const addUser = async (req, res) => {
  try {

    let { username, firstName, lastName, email, password, roleId } = req.body;

    let status = await Practitioner.findOne({ where: { email: email } });

    if (status) {
      return res.status(400).send({ message: "Email already exists" });
    } else {
      status = await Customer.findOne({ where: { email: email } });
      if (status) {
        return res.status(400).send({ message: "Email already exists" });
      }
    }

    password = await hashPassword(password);

    const data = await User.create({
      firstName: firstName,
      lastName: lastName,
      email: email,
      password: password,
      roleId: roleId,
      username: username,
    });



    res.status(201).send({ message: "User Created" });
  } catch (err) {
    let messages = {};

    console.log(err);


    if (err.errors) {
      err.errors.forEach((error) => {
        switch (error.validatorKey) {
          case "isEmail":
            messages[error.path] = "Valid email required";
            break;

          case "not_unique":
            messages[error.path] = "Email already exists";
            break;

          // Add more cases for other validators if needed
        }
      });
    }

    res.status(403).send({ message: "User Not Created", err: messages });
  }
};

const updateUser = async (req, res) => {
  try {
    const userId = req.params.userId; // Assuming you have the user ID in the request parameters

    // Fetch the existing user
    let user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).send({ message: "User not found" });
    }

    // Extract updated user data from the request body
    const { username, firstName, lastName, email, password, roleId } = req.body;

    // Check if the new email already exists for another user
    const emailExists = await User.findOne({
      where: { email: email, id: { [Sequelize.Op.not]: userId } },
    });

    if (emailExists) {
      return res.status(402).send({ message: "Email already exists" });
    }

    // Check if the new username already exists for another user
    const usernameExists = await User.findOne({
      where: { username: username, id: { [Sequelize.Op.not]: userId } },
    });

    if (usernameExists) {
      return res.status(403).send({ message: "Username already exists" });
    }

    // Update user data
    user.username = username || user.username;
    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.email = email || user.email;
    user.roleId = roleId || user.roleId;

    if (password) {
      user.password = await hashPassword(password);
    }

    // Save the updated user
    await user.save();

    res.status(200).send({ message: "User updated successfully" });
  } catch (err) {
    // Handle errors
    console.error(err);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

const deleteAdmin = async (req, res) => {
  try {
    const id = req.params.id;

    // Check if the admin exists
    const admin = await User.findByPk(id);

    if (!admin) {
      return res.status(404).send({ message: "Admin not found" });
    }

    // Delete the admin
    await User.destroy({ where: { id: admin.id } });

    return res.status(200).send({ message: "Admin deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

//LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send({ message: "All fields are required" });
    }

    let data = await User.findOne({ where: { email: email } });

    if (data) {
      const status = await comparePassword(password, data.password);

      if (status) {
        await User.update(
          { lastLogin: new Date() },
          { where: { email: email } }
        );

        const token = generateToken(data.id, data.roleId, data.email);

        return res
          .status(200)
          .send({ message: "Logged In Successfully", token: token });
      } else {
        return res.status(401).send({ message: "Invalid email or password." });
      }
    } else {
      data = await Practitioner.findOne({ where: { email: email, isDeleted: false } });

      if (data) {
        if (data?.status === "INACTIVE") {
          return res.status(408).send({ message: "Account Inactivated" })
        }
        else if (!data?.isVerified) {
          return res.status(409).send({ message: "Account Not Verified", createdAt: data?.createdAt })
        }

        const status = await comparePassword(password, data.password);

        if (status) {
          const token = generateToken(data.id, data.roleId, data.email);

          return res
            .status(200)
            .send({ message: "Logged In Successfully", token: token });
        } else {
          return res.status(401).send({ message: "Invalid email or password." });
        }
      } else {
        data = await Customer.findOne({ where: { email: email, isDeleted: false } });

        if (data) {

          if (data?.status === "INACTIVE") {
            return res.status(408).send({ message: "Account Inactivated" })
          }
          else if (!data?.isVerified) {
            return res.status(409).send({ message: "Account Not Verified", createdAt: data?.createdAt })
          }

          const status = await comparePassword(password, data.password);

          if (status) {
            const token = generateToken(data.id, data.roleId, data.email);

            return res
              .status(200)
              .send({ message: "LOGGED IN SUCCESFULLY", token: token });
          }
        }

        return res.status(401).send({ message: "Email not found" });
      }
    }
  } catch (err) {
    console.log(err);

    return res.status(500).send({ message: "Error Occured" })
  }
};

const fetchAll = async (req, res) => {
  try {
    const data = await User.findAll({
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "username",
        "lastLogin",
      ],
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["id", "role"],
        },
      ],
      where: {
        roleId: {
          [Sequelize.Op.ne]: 1, // Exclude users with roleId equal to 1
        },
      },
      order: [['id', 'DESC']],
    });

    return res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ error: "Internal Server Error" });
  }
};

const fetchRoles = async (req, res) => {
  try {
    const data = await Role.findAll({
      attributes: ["id", "role"],
      where: {
        role: {
          [Sequelize.Op.notIn]: ["practitioner", "customer", "admin"],
        },
      },
    });

    return res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error fetching" });
  }
};

const fetchUsersByRoleId = async (req, res) => {
  try {
    const { roleId } = req.params
    const data = await User.findAll({
      where: {
        roleId: roleId,
      },
    });

    return res.status(200).send({ data: data });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Error fetching" });
  }
};

const fetchUser = async (req, res) => {
  const { email } = req.params;

  try {
    let data = await Customer.findOne({
      attributes: {
        exclude: ['password', 'otp', 'createdAt', 'updatedAt', 'roleId'],
      },
      where: {
        email: email,
        isDeleted: false,
      }
    })

    if (!data) {
      data = await Practitioner.findOne({
        attributes: {
          exclude: ['password', 'otp', 'createdAt', 'updatedAt', 'roleId'],
        },
        where: {
          email: email,
          isDeleted: false,
        }
      })

      if (!data) {
        data = await User.findOne({
          attributes: {
            exclude: ['password', 'createdAt', 'updatedAt', 'roleId'],
          }, where: {
            email: email
          }
        })

        if (!data) {
          return res.status(404).send({ message: "Account not found" })
        }
        else {
          return res.status(200).send({ data: data })
        }
      } else {
        return res.status(200).send({ data: data })
      }
    }
    else {
      return res.status(200).send({ data: data })
    }
  }
  catch (err) {
    return res.status(500).send({ message: "Internal Server Error" })
  }
}

const removeConnection = async (req, res) => {
  try {
    const { practitionerId, customerId } = req.body;

    const status = await Connection.destroy({
      where: {
        practitionerId: practitionerId,
        customerId: customerId
      }
    })

    if (status[0] === 0) {
      return res.status(400).send({ message: "Error occured while deleting connection" })
    }

    return res.status(200).send({ message: "Connection removed successfully" })
  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Internal Server Error" })
  }
}

module.exports = {
  addUser,
  updateUser,
  login,
  fetchAll,
  fetchRoles,
  deleteAdmin,
  fetchUser,
  removeConnection,
  fetchUsersByRoleId
};
