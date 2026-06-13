const jwt = require("jsonwebtoken");

const generateToken = (id, role, email) => {

  id = id.toString();

  role = role.toString();

  const token = jwt.sign({ id, role, email }, process.env.SECRETKEY);

  return token;
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.SECRETKEY, (err, decoded) => {
    if (err) {
      console.log(err);
      return null;
    } else {
      return decoded;
    }
  });
};

module.exports = { generateToken, verifyToken };
