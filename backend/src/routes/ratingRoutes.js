const express = require('express');
const router = express.Router();
const { submitRating, updateRating } = require('../controllers/ratingController');
const { authenticate, authorize } = require('../middleware/auth');
const handleValidation = require('../middleware/validate');
const { ratingValueValidator } = require('../middleware/validators');

router.use(authenticate, authorize('USER'));

router.post('/:storeId', [ratingValueValidator], handleValidation, submitRating);
router.put('/:storeId', [ratingValueValidator], handleValidation, updateRating);

module.exports = router;
