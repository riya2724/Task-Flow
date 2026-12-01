const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'taskflow_secret_key', {
    expiresIn: process.env.JWT_EXPIRES || '7d',
  });

// POST /api/auth/signup
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: '⚠️ All fields are required' });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(409).json({ message: '📧 Email already registered' });

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json({ message: '🎉 Account created!', token, user });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: '⚠️ Email and password required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: '❌ Invalid email or password' });

    const token = signToken(user._id);
    user.password = undefined;

    res.json({ message: `👋 Welcome back, ${user.name}!`, token, user });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/refresh
exports.refreshToken = async (req, res, next) => {
  try {
    const { token } = req.body;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'taskflow_secret_key');
    const newToken = signToken(decoded.id);
    res.json({ token: newToken });
  } catch (err) {
    res.status(401).json({ message: '🔒 Invalid or expired token' });
  }
};
