const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name required'),
    body('email').isString().trim().isEmail().withMessage('Valid email required'),
    body('password')
      .isString()
      .isLength({ min: 10 })
      .custom((v) => Buffer.byteLength(v) <= 72)
      .withMessage('Password min 10 characters, max 72 bytes'),
  ],
  register,
);

router.post(
  '/login',
  [
    body('email').isString().trim().isEmail().withMessage('Valid email required'),
    body('password').isString().notEmpty().withMessage('Password required'),
  ],
  login,
);

router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;
