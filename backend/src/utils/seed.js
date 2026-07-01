require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Store } = require('../models');

const run = async () => {
  await sequelize.sync();

  const adminEmail = 'admin@storeratings.com';
  const existingAdmin = await User.findOne({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hashed = await bcrypt.hash('Admin@1234', 10);
    await User.create({
      name: 'System Administrator Account',
      email: adminEmail,
      password: hashed,
      address: 'Head Office, Platform HQ',
      role: 'ADMIN',
    });
    console.log(`Admin created -> email: ${adminEmail} | password: Admin@1234`);
  } else {
    console.log('Admin already exists, skipping.');
  }

  const ownerEmail = 'owner@storeratings.com';
  let owner = await User.findOne({ where: { email: ownerEmail } });
  if (!owner) {
    const hashed = await bcrypt.hash('Owner@1234', 10);
    owner = await User.create({
      name: 'Demo Store Owner Account User',
      email: ownerEmail,
      password: hashed,
      address: '123 Owner Street, Business District',
      role: 'STORE_OWNER',
    });
    console.log(`Store owner created -> email: ${ownerEmail} | password: Owner@1234`);
  }

  const existingStore = await Store.findOne({ where: { owner_id: owner.id } });
  if (!existingStore) {
    await Store.create({
      name: 'The Demo Corner Store',
      email: 'contact@democornerstore.com',
      address: '456 Market Avenue, Downtown',
      owner_id: owner.id,
    });
    console.log('Demo store created and linked to owner.');
  }

  console.log('Seeding complete.');
  process.exit(0);
};

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
