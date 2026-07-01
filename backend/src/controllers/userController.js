const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, Store, Rating, sequelize } = require('../models');

const ALLOWED_SORT_FIELDS = ['name', 'email', 'address', 'role', 'created_at'];

// Admin: create a user of any role (USER, ADMIN, STORE_OWNER)
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
      address,
      role: role || 'USER',
    });

    return res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create user', error: err.message });
  }
};

// Admin: list normal + admin + store owner users with filters and sorting
const listUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;

    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };
    if (role) where.role = role;

    const order = ALLOWED_SORT_FIELDS.includes(sortBy)
      ? [[sortBy, sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']]
      : [['name', 'ASC']];

    const users = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'address', 'role', 'created_at'],
      order,
    });

    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch users', error: err.message });
  }
};

// Admin: view full details of a single user; include rating if STORE_OWNER
const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'address', 'role', 'created_at'],
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    let result = user.toJSON();

    if (user.role === 'STORE_OWNER') {
      const store = await Store.findOne({ where: { owner_id: user.id } });
      if (store) {
        const avg = await Rating.findOne({
          where: { store_id: store.id },
          attributes: [[sequelize.fn('AVG', sequelize.col('value')), 'avgRating']],
          raw: true,
        });
        result.store = { id: store.id, name: store.name };
        result.rating = avg && avg.avgRating ? parseFloat(avg.avgRating).toFixed(2) : null;
      }
    }

    return res.json({ user: result });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch user', error: err.message });
  }
};

// Admin dashboard stats
const dashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);
    return res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch dashboard stats', error: err.message });
  }
};

module.exports = { createUser, listUsers, getUserById, dashboardStats };
