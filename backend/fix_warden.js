const mongoose = require('mongoose');
const User = require('./models/User');

async function fixWarden() {
  try {
    await mongoose.connect('mongodb://localhost:27017/hms');
    console.log('Connected to MongoDB');

    // Find and update the warden user
    const result = await User.findOneAndUpdate(
      { email: 'warden@hostel.edu' },
      { role: 'Warden' },
      { new: true }
    );

    if (result) {
      console.log('Updated Warden user:', result.name, result.email, result.role);
    } else {
      console.log('Warden user not found, creating new one...');

      // Create new warden user if not found
      const newWarden = new User({
        name: 'Sarah Wilson',
        email: 'warden@hostel.edu',
        password: 'warden123',
        role: 'Warden'
      });

      await newWarden.save();
      console.log('Created new Warden user');
    }

    // Verify the user exists and has correct role
    const verifyUser = await User.findOne({ email: 'warden@hostel.edu' });
    console.log('Verified user:', verifyUser.name, verifyUser.email, verifyUser.role);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

fixWarden();
