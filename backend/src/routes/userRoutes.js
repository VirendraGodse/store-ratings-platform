const express = require('express');
const router = express.Router();
const { createUser, listUsers, getUserById, dashboardStats } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const handleValidation = require('../middleware/validate');
const {
  nameValidator,
  emailValidator,
  addressValidator,
  passwordValidator,
  roleValidator,
} = require('../middleware/validators');

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', dashboardStats);

router.get('/', listUsers);

router.get('/:id', getUserById);

router.post(
  '/',
  [nameValidator, emailValidator, addressValidator, passwordValidator, roleValidator],
  handleValidation,
  createUser
);

module.exports = router;
