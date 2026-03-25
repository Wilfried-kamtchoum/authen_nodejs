const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const authMiddleware = require('../middlewares/auth');
const {
    validateRegister,
    validateLogin,
    validateVerifyOTP
} = require('../middlewares/validation');

// Public routes
router.post('/register', validateRegister, AuthController.register);
router.post('/login', validateLogin, AuthController.login);
router.post('/verify-otp', validateVerifyOTP, AuthController.verifyOTP);

// Protected route (requires token)
router.get('/profile', authMiddleware, AuthController.getProfile);

module.exports = router;