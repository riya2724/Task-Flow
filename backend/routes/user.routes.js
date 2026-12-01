const express = require('express');
const router = express.Router();
const User = require('../models/User.model');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);

// GET /api/users/profile
router.get('/profile', async (req, res) => {
  res.json({ user: req.user });
});

// PUT /api/users/profile
router.put('/profile', async (req, res, next) => {
  try {
    const { name, preferences } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { ...(name && { name }), ...(preferences && { preferences }) },
      { new: true, runValidators: true }
    );
    res.json({ message: '✅ Profile updated!', user });
  } catch (err) { next(err); }
});

// PUT /api/users/password
router.put('/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.comparePassword(currentPassword)))
      return res.status(400).json({ message: '❌ Current password incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ message: '🔒 Password changed!' });
  } catch (err) { next(err); }
});

module.exports = router;
