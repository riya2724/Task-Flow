const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

exports.protect = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer '))
      return res.status(401).json({ message: '🔒 Authentication required' });

    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'taskflow_secret_key');

    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: '🔒 User no longer exists' });

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError')
      return res.status(401).json({ message: '🔒 Token expired — please login again' });
    return res.status(401).json({ message: '🔒 Invalid token' });
  }
};

exports.errorHandler = (err, req, res, next) => {
  console.error('❌', err.message);
  const status = err.statusCode || 500;
  res.status(status).json({ message: err.message || 'Internal server error' });
};
