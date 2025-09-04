const mongoose = require('mongoose');
const User = require('./models/User');

require('dotenv').config();

async function updateAllPasswords() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hms');
    console.log('Connected to MongoDB');

    // Password updates
    const passwordUpdates = [
      { email: 'admin@hostel.edu', password: 'Admin123' },
      { email: 'warden@hostel.edu', password: 'Warden123' },
      { email: 'mike@student.edu', password: 'Student123' },
      { email: 'security@hostel.edu', password: 'Security123' },
      { email: 'mess@hostel.edu', password: 'Mess123' }
    ];

    for (const update of passwordUpdates) {
      const user = await User.findOne({ email: update.email });
      if (user) {
        console.log(`Current password hash for ${update.email}:`, user.password);
        user.password = update.password;
        await user.save();
        console.log(`Updated password for ${update.email} to ${update.password}`);

        // Verify the password works
        const isMatch = await user.comparePassword(update.password);
        console.log(`Password verification for ${update.email}:`, isMatch);
      } else {
        console.log(`User not found: ${update.email}`);
      }
    }

    console.log('All password updates completed');
  } catch (error) {
    console.error('Error updating passwords:', error);
  } finally {
    mongoose.connection.close();
  }
}

updateAllPasswords();
