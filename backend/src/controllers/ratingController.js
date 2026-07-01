const { Rating, Store } = require('../models');

// Normal user: submit a new rating (1-5) for a store
const submitRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { value } = req.body;

    const store = await Store.findByPk(storeId);
    if (!store) return res.status(404).json({ message: 'Store not found' });

    const existing = await Rating.findOne({ where: { user_id: req.user.id, store_id: storeId } });
    if (existing) {
      return res.status(409).json({ message: 'You have already rated this store. Use update instead.' });
    }

    const rating = await Rating.create({ value, user_id: req.user.id, store_id: storeId });
    return res.status(201).json({ message: 'Rating submitted successfully', rating });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit rating', error: err.message });
  }
};

// Normal user: modify their previously submitted rating
const updateRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { value } = req.body;

    const rating = await Rating.findOne({ where: { user_id: req.user.id, store_id: storeId } });
    if (!rating) {
      return res.status(404).json({ message: 'You have not rated this store yet' });
    }

    rating.value = value;
    await rating.save();

    return res.json({ message: 'Rating updated successfully', rating });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update rating', error: err.message });
  }
};

module.exports = { submitRating, updateRating };
