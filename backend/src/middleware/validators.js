const { body } = require('express-validator');

const nameValidator = body('name')
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be between 20 and 60 characters');

const emailValidator = body('email')
  .trim()
  .isEmail()
  .withMessage('Must be a valid email address')
  .normalizeEmail();

const addressValidator = body('address')
  .optional({ checkFalsy: true })
  .isLength({ max: 400 })
  .withMessage('Address must not exceed 400 characters');

const passwordValidator = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be 8-16 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'/]/)
  .withMessage('Password must contain at least one special character');

const ratingValueValidator = body('value')
  .isInt({ min: 1, max: 5 })
  .withMessage('Rating value must be an integer between 1 and 5');

const roleValidator = body('role')
  .optional()
  .isIn(['ADMIN', 'USER', 'STORE_OWNER'])
  .withMessage('Role must be one of ADMIN, USER, STORE_OWNER');

module.exports = {
  nameValidator,
  emailValidator,
  addressValidator,
  passwordValidator,
  ratingValueValidator,
  roleValidator,
};
