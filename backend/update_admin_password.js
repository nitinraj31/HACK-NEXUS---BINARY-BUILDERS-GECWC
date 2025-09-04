
const mongoose = require('mongoose');
const User = require('./models/User');

require('dotenv').config();

async function updateAdminPassword() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hms');
    console.log('Connected to MongoDB');

    const user = await User.findOne({ email: 'admin@hostel.edu' });
    if (!user) {
      console.log('Admin user not found');
      return;
    }

    console.log('Current password hash:', user.password);
    user.password = 'Admin123';
    console.log('Setting password to Admin123');
    await user.save();
    console.log('Saved user, new password hash:', user.password);

    // Verify the password works
    const isMatch = await user.comparePassword('Admin123');
    console.log('Password verification result:', isMatch);

    console.log('Updated admin password to Admin123');
  } catch (error) {
    console.error('Error updating password:', error);
  } finally {
    mongoose.connection.close();
  }
}

updateAdminPassword();
