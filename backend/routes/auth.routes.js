// routes/auth.routes.js
const express = require('express');
const router = express.Router();
const { signup, login, getMe, refreshToken } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/signup',  signup);
router.post('/login',   login);
router.get('/me',       protect, getMe);
router.post('/refresh', refreshToken);

module.exports = router;
