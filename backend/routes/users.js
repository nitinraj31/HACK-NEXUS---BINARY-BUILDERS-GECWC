const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Get all users (filtered by role)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query = {};
    const { role } = req.user;
    const { unallocated, studentOnly } = req.query;

    // Build query based on role
    if (role === 'Admin') {
      // Admin can see all users
    } else if (role === 'Staff') {
      // Staff can see Students and other Staff
      query.role = { $in: ['Student', 'Staff'] };
    } else if (role === 'Student') {
      // Students can only see themselves
      query._id = req.user._id;
    } else {
      // Other roles (if any) can see only their own data
      query._id = req.user._id;
    }

    // Filter for unallocated students (no room assigned)
    if (unallocated === 'true') {
      query.roomNumber = { $in: ['', null] };
      query.role = 'Student';
    }

    // Filter for students only
    if (studentOnly === 'true') {
      query.role = 'Student';
    }

    const users = await User.find(query).select('-password').sort({ name: 1 });

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, getUser, (req, res) => {
  // Check if user can access this specific user data
  const { role } = req.user;
  const targetUser = res.user;

  if (role === 'Admin') {
    // Admin can access all
  } else if (role === 'Staff' && (targetUser.role === 'Student' || targetUser.role === 'Staff')) {
    // Staff can access Students and other Staff
  } else if (req.user._id.toString() === targetUser._id.toString()) {
    // Users can access their own data
  } else {
    return res.status(403).json({ message: 'Access denied' });
  }

  res.json({
    _id: targetUser._id,
    name: targetUser.name,
    email: targetUser.email,
    role: targetUser.role,
    studentId: targetUser.studentId,
    roomNumber: targetUser.roomNumber,
    phone: targetUser.phone,
    address: targetUser.address,
    isActive: targetUser.isActive,
    createdAt: targetUser.createdAt
  });
});

// Create new user (Admin and Warden)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Check if user is Admin or Warden
    if (req.user.role !== 'Admin' && req.user.role !== 'Warden') {
      return res.status(403).json({ message: 'Access denied. Admin or Warden role required.' });
    }

    // Validate required fields
    if (!req.body.name || !req.body.email || !req.body.password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(req.body.email)) {
      return res.status(400).json({ message: 'Invalid email address format.' });
    }

    // Validate password length
    if (req.body.password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    // Validate role for Student
    if (req.body.role === 'Student' && !req.body.studentId) {
      return res.status(400).json({ message: 'Student ID is required for students.' });
    }

    const user = new User({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: req.body.role || 'Student',
      studentId: req.body.studentId,
      roomNumber: req.body.roomNumber || '',
      phone: req.body.phone || '',
      address: req.body.address || ''
    });

    const newUser = await user.save();
    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      studentId: newUser.studentId,
      roomNumber: newUser.roomNumber
    });
  } catch (err) {
    // Handle duplicate key errors
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(400).json({ message: `${field} already exists.` });
    }
    res.status(400).json({ message: err.message });
  }
});

// Update user (Admin only or self-update)
router.patch('/:id', authenticateToken, getUser, async (req, res) => {
  try {
    // Check if user is Admin or updating their own profile
    if (req.user.role !== 'Admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Access denied. You can only update your own profile.' });
    }

    // Prevent non-admin users from changing roles
    if (req.body.role != null && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Only Admin can change user roles.' });
    }

    if (req.body.name != null) {
      res.user.name = req.body.name;
    }
    if (req.body.email != null) {
      res.user.email = req.body.email;
    }
    if (req.body.roomNumber != null) {
      res.user.roomNumber = req.body.roomNumber;
    }
    if (req.body.phone != null) {
      res.user.phone = req.body.phone;
    }
    if (req.body.address != null) {
      res.user.address = req.body.address;
    }
    if (req.body.role != null && req.user.role === 'Admin') {
      res.user.role = req.body.role;
    }

    const updatedUser = await res.user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      studentId: updatedUser.studentId,
      roomNumber: updatedUser.roomNumber
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete user (Admin only)
router.delete('/:id', authenticateToken, getUser, async (req, res) => {
  try {
    // Check if user is Admin
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    // Prevent admin from deleting themselves
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'Cannot delete your own account.' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Middleware to get user by ID
async function getUser(req, res, next) {
  let user;
  try {
    user = await User.findById(req.params.id);
    if (user == null) {
      return res.status(404).json({ message: 'Cannot find user' });
    }
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
  res.user = user;
  next();
}

module.exports = router;
