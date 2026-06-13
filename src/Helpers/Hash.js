const bcrypt = require("bcrypt");

const hashPassword = async (pass) => {
  const encrypt = await bcrypt.hash(pass, 10);

  return encrypt;
};

const comparePassword = async (pass, hash) => {
  try {
    const isMatch = await bcrypt.compare(pass, hash);
    return isMatch;
  } catch (err) {
    console.error(err);
  }
};

module.exports = { hashPassword, comparePassword };
