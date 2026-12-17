require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Admin = require('../models/Admin');
const connectDB = require('../config/db');

async function createAdmin() {
  try {
    const { input, password } = await import('@inquirer/prompts');

    await connectDB();

    const username = (await input({
      message: 'Enter admin username:'
    })).trim().toLowerCase();

    if (!/^[a-z0-9_]{4,30}$/.test(username)) {
      throw new Error('Invalid username.');
    }

    const existingAdmin = await Admin.findOne({ username });

    if (existingAdmin) {
      throw new Error('Username already exists.');
    }

    const adminPassword = await password({
      message: 'Enter admin password:',
      mask: '*'
    });

    if (
      adminPassword.length < 12 ||
      Buffer.byteLength(adminPassword, 'utf8') > 72
    ) {
      throw new Error('Password must be at least 12 characters and no more than 72 bytes.');
    }

    const confirmPassword = await password({
      message: 'Confirm admin password:',
      mask: '*'
    });

    if (adminPassword !== confirmPassword) {
      throw new Error('Passwords do not match.');
    }

    const passwordHash = await bcrypt.hash(adminPassword, 12);

    await Admin.init();

    await Admin.create({
      username,
      passwordHash
    });

    console.log('Admin account created successfully!');

  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
