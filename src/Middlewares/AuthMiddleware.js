const { verifyToken } = require("../Helpers/JWT");
const db = require("../../models");

const Practitioner = db.Practitioner;

const Auth = (req, res, next) => {
  try {
    const token = req.headers.authorization;


    if (!token) {
      return res.status(401).json({ error: "Unauthorized: No token provided" });
    }

    new Promise((resolve, reject) => {
      const decoded = verifyToken(token);

      if (decoded) {
        resolve(decoded);
      } else {
        reject("Invalid token");
      }
    })
      .then(async(decoded) => {
        req.user = decoded;
        
        next();
      })
      .catch((err) => {
        return res.status(401).json({ error: "Unauthorized: Invalid token" });
      });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = { Auth };
