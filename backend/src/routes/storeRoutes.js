const express = require('express');
const router = express.Router();
const {
  createStore,
  listStoresAdmin,
  listStoresForUser,
  ownerDashboard,
} = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');
const handleValidation = require('../middleware/validate');
const { body } = require('express-validator');

// Admin: create store
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  [
    body('name').trim().notEmpty().withMessage('Store name is required'),
    body('email').trim().isEmail().withMessage('Must be a valid email address').normalizeEmail(),
    body('address').optional({ checkFalsy: true }).isLength({ max: 400 }),
    body('ownerId').optional({ checkFalsy: true }).isInt().withMessage('ownerId must be an integer'),
  ],
  handleValidation,
  createStore
);

// Admin: list all stores
router.get('/admin', authenticate, authorize('ADMIN'), listStoresAdmin);

// Store Owner: dashboard
router.get('/owner/dashboard', authenticate, authorize('STORE_OWNER'), ownerDashboard);

// Normal user: browse/search stores
router.get('/', authenticate, authorize('USER'), listStoresForUser);

module.exports = router;
