const mongoose = require('mongoose');
const User = require('./models/User');

require('dotenv').config();

async function updateWardenRole() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hms');
    console.log('Connected to MongoDB');

    // First, check if user exists
    const existingUser = await User.findOne({ email: 'warden@hostel.edu' });
    if (existingUser) {
      console.log('Existing user found:', existingUser.name, 'Current role:', existingUser.role);
    } else {
      console.log('User not found, creating new Warden user...');
      const newUser = new User({
        name: 'Sarah Wilson',
        email: 'warden@hostel.edu',
        password: 'warden123',
        role: 'Warden',
        phone: '+1234567891',
        isActive: true
      });
      await newUser.save();
      console.log('Created new Warden user:', newUser.name, 'Role:', newUser.role);
      return;
    }

    const result = await User.findOneAndUpdate(
      { email: 'warden@hostel.edu' },
      { role: 'Warden' },
      { new: true }
    );

    if (result) {
      console.log('Updated user role to Warden:', result.name, 'New role:', result.role);
    } else {
      console.log('Failed to update user role');
    }
  } catch (error) {
    console.error('Error updating role:', error);
  } finally {
    mongoose.connection.close();
  }
}

updateWardenRole();
