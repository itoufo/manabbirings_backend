const jwt = require('jsonwebtoken');
const { Admin } = require('../models');

const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      req.admin = await Admin.findByPk(decoded.id, {
        attributes: { exclude: ['password'] }
      });
      
      if (!req.admin || !req.admin.isActive) {
        return res.status(401).json({ message: 'Admin not authorized' });
      }
      
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const authorizeAdmin = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ 
        message: `Admin role ${req.admin.role} is not authorized to access this route` 
      });
    }
    next();
  };
};

module.exports = { protectAdmin, authorizeAdmin };