const express = require('express');
const router = express.Router();
const { signup, login, me, updatePassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const handleValidation = require('../middleware/validate');
const {
  nameValidator,
  emailValidator,
  addressValidator,
  passwordValidator,
} = require('../middleware/validators');
const { body } = require('express-validator');

router.post(
  '/signup',
  [nameValidator, emailValidator, addressValidator, passwordValidator],
  handleValidation,
  signup
);

router.post(
  '/login',
  [emailValidator, body('password').notEmpty().withMessage('Password is required')],
  handleValidation,
  login
);

router.get('/me', authenticate, me);

router.put(
  '/update-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8, max: 16 })
      .withMessage('New password must be 8-16 characters')
      .matches(/[A-Z]/)
      .withMessage('New password must contain at least one uppercase letter')
      .matches(/[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'/]/)
      .withMessage('New password must contain at least one special character'),
  ],
  handleValidation,
  updatePassword
);

module.exports = router;
