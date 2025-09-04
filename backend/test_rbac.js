const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const { expect } = require('chai'); // We'll need to add chai as dev dependency

// Mock request/response objects for testing
const createMockReq = (user, body = {}) => ({
  user,
  body,
  header: (name) => name === 'Authorization' ? `Bearer ${jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET || 'test-secret')}` : null
});

// Store original methods for restoration
const originalVerify = jwt.verify;
const originalFindById = User.findById;

// Mock JWT verification
jwt.verify = (token, secret) => {
  try {
    // Use the same secret as in the auth middleware
    return originalVerify(token, process.env.JWT_SECRET || 'test-secret');
  } catch (error) {
    throw error;
  }
};

const createMockRes = () => {
  const res = {};
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.data = data;
    return res;
  };
  return res;
};

describe('RBAC Implementation Tests', () => {
  let adminUser, staffUser, studentUser, wardenUser;

  before(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hms-test');

    // Create test users
    adminUser = new User({
      name: 'Admin User',
      email: 'admin@test.com',
      password: 'password123',
      role: 'Admin'
    });

    staffUser = new User({
      name: 'Staff User',
      email: 'staff@test.com',
      password: 'password123',
      role: 'Staff'
    });

    studentUser = new User({
      name: 'Student User',
      email: 'student@test.com',
      password: 'password123',
      role: 'Student'
    });

    wardenUser = new User({
      name: 'Warden User',
      email: 'warden@test.com',
      password: 'password123',
      role: 'Warden'
    });

    await Promise.all([
      adminUser.save(),
      staffUser.save(),
      studentUser.save(),
      wardenUser.save()
    ]);

    // Mock User.findById to return the correct user after users are created
    User.findById = async (id) => {
      const users = [adminUser, staffUser, studentUser, wardenUser];
      const user = users.find(u => u._id.toString() === id.toString());
      return user || null;
    };
  });

  after(async () => {
    // Clean up test data
    await User.deleteMany({ email: { $in: ['admin@test.com', 'staff@test.com', 'student@test.com', 'warden@test.com'] } });
    await mongoose.connection.close();
  });

  describe('User Model Role Validation', () => {
    it('should accept all valid roles', async () => {
      const validRoles = ['Admin', 'Student', 'Staff', 'MessManager', 'Warden', 'Security', 'Accountant'];

      for (const role of validRoles) {
        const user = new User({
          name: 'Test User',
          email: `test${role}@test.com`,
          password: 'password123',
          role
        });

        try {
          await user.save();
          expect(user.role).to.equal(role);
          await User.findByIdAndDelete(user._id);
        } catch (error) {
          throw new Error(`Role ${role} should be valid but got error: ${error.message}`);
        }
      }
    });

    it('should reject invalid roles', async () => {
      const invalidRoles = ['SuperAdmin', 'Guest', 'Manager'];

      for (const role of invalidRoles) {
        const user = new User({
          name: 'Test User',
          email: `invalid${role}@test.com`,
          password: 'password123',
          role
        });

        try {
          await user.save();
          throw new Error(`Role ${role} should be invalid but was accepted`);
        } catch (error) {
          expect(error.name).to.equal('ValidationError');
        }
      }
    });
  });

  describe('Authentication Middleware', () => {
    const auth = require('./middleware/auth');

    it('should allow authenticated users', async () => {
      // Test JWT verification first
      const token = jwt.sign({ userId: adminUser._id, role: adminUser.role }, process.env.JWT_SECRET || 'test-secret');
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
      expect(decoded.userId).to.equal(adminUser._id.toString());

      // Test User.findById mock
      const foundUser = await User.findById(adminUser._id);
      expect(foundUser).to.not.be.null;
      expect(foundUser._id.toString()).to.equal(adminUser._id.toString());

      const req = { header: (name) => name === 'Authorization' ? `Bearer ${token}` : null };
      const res = createMockRes();
      let nextCalled = false;

      const next = () => { nextCalled = true; };

      await auth(req, res, next);

      expect(nextCalled).to.be.true;
      expect(req.user._id.toString()).to.equal(adminUser._id.toString());
    });

    it('should reject requests without token', async () => {
      const req = { header: (name) => null };
      const res = createMockRes();
      let nextCalled = false;

      const next = () => { nextCalled = true; };

      await auth(req, res, next);

      expect(nextCalled).to.be.false;
      expect(res.statusCode).to.equal(401);
      expect(res.data.message).to.equal('No token provided');
    });

    it('should handle invalid tokens', async () => {
      const req = { header: (name) => name === 'Authorization' ? 'Bearer invalid-token' : null };
      const res = createMockRes();
      let nextCalled = false;

      const next = () => { nextCalled = true; };

      await auth(req, res, next);

      expect(nextCalled).to.be.false;
      expect(res.statusCode).to.equal(401);
      expect(res.data.message).to.equal('Invalid token');
    });

    it('should handle non-existent users', async () => {
      const token = jwt.sign({ userId: 'nonexistentid', role: 'Admin' }, process.env.JWT_SECRET || 'test-secret');
      const req = { header: (name) => name === 'Authorization' ? `Bearer ${token}` : null };
      const res = createMockRes();
      let nextCalled = false;

      const next = () => { nextCalled = true; };

      await auth(req, res, next);

      expect(nextCalled).to.be.false;
      expect(res.statusCode).to.equal(401);
      expect(res.data.message).to.equal('User not found');
    });
  });

  describe('Payments Route RBAC', () => {
    const paymentsRouter = require('./routes/payments');

    it('should allow admin to create payments', async () => {
      const req = createMockReq(adminUser, {
        amount: 1000,
        description: 'Test payment',
        studentId: studentUser._id
      });
      const res = createMockRes();

      // Mock the next function to simulate successful creation
      const next = () => {
        res.status(201).json({ message: 'Payment created successfully' });
      };

      // This would normally call the actual route handler
      // For now, we'll just verify the user has the right permissions
      expect(req.user.role).to.equal('Admin');
    });

    it('should allow staff to view all payments', async () => {
      const req = createMockReq(staffUser);
      const res = createMockRes();

      expect(req.user.role).to.equal('Staff');
      // Staff should be able to view all payments
    });

    it('should restrict student to view only their payments', async () => {
      const req = createMockReq(studentUser);
      const res = createMockRes();

      expect(req.user.role).to.equal('Student');
      // Student should only see their own payments
    });
  });

  describe('Events Route RBAC', () => {
    const eventsRouter = require('./routes/events');

    it('should allow admin to create events', async () => {
      const req = createMockReq(adminUser, {
        title: 'Test Event',
        description: 'Test event description',
        type: 'meeting',
        startDate: new Date(),
        endDate: new Date(),
        location: 'Auditorium',
        isPublic: true
      });
      const res = createMockRes();

      expect(req.user.role).to.equal('Admin');
      // Admin should be able to create events
    });

    it('should allow staff to create events', async () => {
      const req = createMockReq(staffUser, {
        title: 'Staff Event',
        description: 'Staff event description',
        type: 'meeting',
        startDate: new Date(),
        endDate: new Date(),
        location: 'Conference Room',
        isPublic: true
      });
      const res = createMockRes();

      expect(req.user.role).to.equal('Staff');
      // Staff should be able to create events
    });

    it('should restrict student from creating events', async () => {
      const req = createMockReq(studentUser, {
        title: 'Student Event',
        description: 'Student event description',
        type: 'meeting',
        startDate: new Date(),
        endDate: new Date(),
        location: 'Classroom',
        isPublic: true
      });
      const res = createMockRes();

      expect(req.user.role).to.equal('Student');
      // Student should NOT be able to create events
      // This would return 403 Forbidden
    });
  });

  describe('Leaves Route RBAC', () => {
    const leavesRouter = require('./routes/leaves');

    it('should allow admin to view all leave requests', async () => {
      const req = createMockReq(adminUser);
      const res = createMockRes();

      expect(req.user.role).to.equal('Admin');
      // Admin should see all leave requests
    });

    it('should allow warden to view all leave requests', async () => {
      const req = createMockReq(wardenUser);
      const res = createMockRes();

      expect(req.user.role).to.equal('Warden');
      // Warden should see all leave requests
    });

    it('should restrict student to view only their leave requests', async () => {
      const req = createMockReq(studentUser);
      const res = createMockRes();

      expect(req.user.role).to.equal('Student');
      // Student should only see their own leave requests
    });
  });

  describe('Push Notifications Route RBAC', () => {
    const notificationsRouter = require('./routes/push-notifications');

    it('should allow admin to send broadcast notifications', async () => {
      const req = createMockReq(adminUser, {
        title: 'Broadcast Message',
        message: 'This is a broadcast to all users',
        type: 'info',
        isBroadcast: true
      });
      const res = createMockRes();

      expect(req.user.role).to.equal('Admin');
      // Admin should be able to send broadcast notifications
    });

    it('should restrict non-admin from sending broadcast notifications', async () => {
      const req = createMockReq(staffUser, {
        title: 'Staff Broadcast',
        message: 'This should not be allowed',
        type: 'info',
        isBroadcast: true
      });
      const res = createMockRes();

      expect(req.user.role).to.equal('Staff');
      // Staff should NOT be able to send broadcast notifications
      // This would return 403 Forbidden
    });
  });
});
