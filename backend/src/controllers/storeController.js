const { Op } = require('sequelize');
const { Store, Rating, User, sequelize } = require('../models');

const ALLOWED_SORT_FIELDS = ['name', 'email', 'address', 'rating'];

// Admin: create a new store, optionally linked to a STORE_OWNER user
const createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const existing = await Store.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'A store with this email already exists' });
    }

    if (ownerId) {
      const owner = await User.findByPk(ownerId);
      if (!owner) return res.status(404).json({ message: 'Owner user not found' });
      if (owner.role !== 'STORE_OWNER') {
        return res.status(400).json({ message: 'Specified owner must have role STORE_OWNER' });
      }
    }

    const store = await Store.create({ name, email, address, owner_id: ownerId || null });
    return res.status(201).json({ message: 'Store created successfully', store });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create store', error: err.message });
  }
};

// Shared helper to build store list with average rating + optional viewer's own rating
const buildStoreListQuery = async ({ name, address, sortBy, sortOrder, viewerId }) => {
  const where = {};
  if (name) where.name = { [Op.iLike]: `%${name}%` };
  if (address) where.address = { [Op.iLike]: `%${address}%` };

  const stores = await Store.findAll({
    where,
    attributes: [
      'id',
      'name',
      'email',
      'address',
      [sequelize.fn('AVG', sequelize.col('ratings.value')), 'avgRating'],
      [sequelize.fn('COUNT', sequelize.col('ratings.id')), 'ratingCount'],
    ],
    include: [{ model: Rating, as: 'ratings', attributes: [] }],
    group: ['Store.id'],
    subQuery: false,
  });

  let results = stores.map((s) => {
    const json = s.toJSON();
    return {
      id: json.id,
      name: json.name,
      email: json.email,
      address: json.address,
      avgRating: json.avgRating ? parseFloat(json.avgRating).toFixed(2) : null,
      ratingCount: parseInt(json.ratingCount, 10) || 0,
    };
  });

  if (viewerId) {
    const myRatings = await Rating.findAll({ where: { user_id: viewerId } });
    const map = {};
    myRatings.forEach((r) => (map[r.store_id] = r.value));
    results = results.map((s) => ({ ...s, myRating: map[s.id] || null }));
  }

  const field = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'name';
  const order = sortOrder && sortOrder.toUpperCase() === 'DESC' ? -1 : 1;
  results.sort((a, b) => {
    let av = field === 'rating' ? parseFloat(a.avgRating) || 0 : (a[field] || '').toString().toLowerCase();
    let bv = field === 'rating' ? parseFloat(b.avgRating) || 0 : (b[field] || '').toString().toLowerCase();
    if (av < bv) return -1 * order;
    if (av > bv) return 1 * order;
    return 0;
  });

  return results;
};

// Admin: list of stores (Name, Email, Address, Rating) with filters & sorting
const listStoresAdmin = async (req, res) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;
    let results = await buildStoreListQuery({ name, address, sortBy, sortOrder });
    if (email) {
      results = results.filter((s) => s.email.toLowerCase().includes(email.toLowerCase()));
    }
    return res.json({ stores: results });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch stores', error: err.message });
  }
};

// Normal user: list/search stores, including own submitted rating
const listStoresForUser = async (req, res) => {
  try {
    const { name, address, sortBy, sortOrder } = req.query;
    const results = await buildStoreListQuery({
      name,
      address,
      sortBy,
      sortOrder,
      viewerId: req.user.id,
    });
    return res.json({ stores: results });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch stores', error: err.message });
  }
};

// Store Owner: dashboard - list of raters + average rating for their store
const ownerDashboard = async (req, res) => {
  try {
    const store = await Store.findOne({ where: { owner_id: req.user.id } });
    if (!store) {
      return res.status(404).json({ message: 'No store associated with this account' });
    }

    const ratings = await Rating.findAll({
      where: { store_id: store.id },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'address'] }],
      order: [['created_at', 'DESC']],
    });

    const avg = await Rating.findOne({
      where: { store_id: store.id },
      attributes: [[sequelize.fn('AVG', sequelize.col('value')), 'avgRating']],
      raw: true,
    });

    return res.json({
      store: { id: store.id, name: store.name, email: store.email, address: store.address },
      averageRating: avg && avg.avgRating ? parseFloat(avg.avgRating).toFixed(2) : null,
      totalRatings: ratings.length,
      raters: ratings.map((r) => ({
        ratingId: r.id,
        value: r.value,
        submittedAt: r.created_at,
        user: r.user,
      })),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch dashboard', error: err.message });
  }
};

module.exports = { createStore, listStoresAdmin, listStoresForUser, ownerDashboard };
