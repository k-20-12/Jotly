// import jwt from 'jsonwebtoken';

// export default function authentication(req,res,next){
//     const authHeader = req.header["authorization"];
//     const token = authHeader && authHeader.split("")[1];

//     if(!token) return res.sendStatus(401);

//     jwt.verify(token , process.env.ACCESS_TOKEN_SECRET,(err,user) => {
//         req.user = user;
//         next();
//     });
// }

import jwt from "jsonwebtoken";

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ error: true, message: "Access token missing" });
  }

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
    if (err) {
      return res
        .status(403)
        .json({ error: true, message: "Invalid token" });
    }

    req.user = user;
    next();
  });
};

export default authenticateToken;