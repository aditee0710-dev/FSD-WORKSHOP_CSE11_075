import mongoose from 'mongoose';
import User from '../models/User.js';

const seedAdminUser = async () => {
  if (mongoose.connection.readyState !== 1) {
    return;
  }

  try {
    const userCount = await User.countDocuments();

    if (userCount > 0) {
      return;
    }

    await User.create({
      name: 'HR Admin',
      email: 'admin@hrms.com',
      password: 'Admin@123',
      role: 'admin',
      status: 'Active',
    });

    console.log('Default admin user seeded: admin@hrms.com');
  } catch (error) {
    console.error(`Admin seed error: ${error.message}`);
  }
};

export default seedAdminUser;
