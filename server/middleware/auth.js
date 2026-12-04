// require('dotenv').config()
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

// 🛡️ Protect routes
// const verifyToken = (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith('Bearer '))
//     return res.status(401).json({ message: 'Access denied. No token.' });

//   const token = authHeader.split(' ')[1];
//   try {
//     const decoded = jwt.verify(token, JWT_SECRET);
//     // console.log(decoded);
//     req.userId = decoded.userId; // make userId available to route
//     req.role = decoded.role;
//     if(!decoded.access){
//       return res.status(401).json({message: 'user access denied'});
//     }
//     next();
//   } catch (err) {
//     res.status(403).json({ message: 'Invalid or expired token' });
//   }
// };

const verifyToken = (OptionOrReq, res, next) => {
  const middleware = (req, res, next, defaultAccess = false) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer '))
      return res.status(401).json({ message: 'Access denied. No token.' });

    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      // console.log(decoded);
      req.userId = decoded.userId; // make userId available to route
      req.role = decoded.role;
      if (!defaultAccess && !decoded.access) {
        return res.status(401).json({ message: 'user access denied' });
      }
      next();
    } catch (err) {
      res.status(403).json({ message: 'Invalid or expired token' });
    }
  }

  if (typeof next === 'function') {
    return middleware(OptionOrReq, res, next);
  }

  const defaultAccess = OptionOrReq !== undefined ? OptionOrReq : false;
  return (req, res, next) => middleware(req, res, next, defaultAccess)

};

module.exports = verifyToken;
