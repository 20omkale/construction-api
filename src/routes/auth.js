const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { registerValidator, loginValidator } = require('../validators');
const { validate } = require('../middleware/errorHandler');

/**
 * @route   POST /auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', registerValidator, validate, register);

/**
 * @route   POST /auth/login
 * @desc    Login and receive JWT token
 * @access  Public
 */
router.post('/login', loginValidator, validate, login);

/**
 * @route   GET /auth/me
 * @desc    Get current authenticated user profile
 * @access  Private
 */
router.get('/me', authenticate, getMe);

module.exports = router;
