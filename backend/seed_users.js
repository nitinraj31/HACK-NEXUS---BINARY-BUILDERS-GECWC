const mongoose = require('mongoose');
const User = require('./models/User');

require('dotenv').config({ path: './backend/.env' });

async function seedUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Demo users data
    const demoUsers = [
      {
        name: 'John Administrator',
        email: 'admin@hostel.edu',
        password: 'Admin123',
        role: 'Admin'
      },
      {
        name: 'Sarah Wilson',
        email: 'warden@hostel.edu',
        password: 'Warden123',
        role: 'Warden'
      },
      {
        name: 'Mike Johnson',
        email: 'mike@student.edu',
        password: 'Student123',
        role: 'Student',
        studentId: 'ST001',
        roomNumber: 'A-201'
      },
      {
        name: 'Robert Guard',
        email: 'security@hostel.edu',
        password: 'Security123',
        role: 'Security'
      },
      {
        name: 'Chef Maria',
        email: 'mess@hostel.edu',
        password: 'Mess123',
        role: 'MessManager'
      }
    ];

    for (const userData of demoUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        console.log(`Created user: ${userData.email}`);
      } else {
        console.log(`User already exists: ${userData.email}`);
      }
    }

    console.log('Seeding completed');
  } catch (error) {
    console.error('Error seeding users:', error);
  } finally {
    mongoose.connection.close();
  }
}

seedUsers();
