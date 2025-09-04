const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT Authentication Middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        message: 'Access token required',
        error: 'NO_TOKEN'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

    // Find user by ID
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        message: 'Account is deactivated',
        error: 'ACCOUNT_INACTIVE'
      });
    }

    // Attach user to request object
    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: user.studentId,
      roomNumber: user.roomNumber,
      phone: user.phone,
      address: user.address,
      isActive: user.isActive,
      createdAt: user.createdAt
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        message: 'Invalid token',
        error: 'INVALID_TOKEN'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token expired',
        error: 'TOKEN_EXPIRED'
      });
    }

    console.error('Auth middleware error:', error);
    res.status(500).json({
      message: 'Authentication failed',
      error: 'AUTH_FAILED'
    });
  }
};

// Role-based authorization middleware
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required',
        error: 'NO_USER'
      });
    }

    // Normalize role to lowercase for consistent comparison
    const userRole = req.user.role ? req.user.role.toLowerCase() : '';

    // Check if user's role is in the allowed roles
    if (!allowedRoles.some(role => role.toLowerCase() === userRole)) {
      return res.status(403).json({
        message: 'Insufficient permissions',
        error: 'INSUFFICIENT_PERMISSIONS',
        requiredRoles: allowedRoles,
        userRole: req.user.role
      });
    }

    next();
  };
};

// Specific role authorization middlewares
const requireAdmin = authorizeRoles('admin');
const requireWarden = authorizeRoles('warden');
const requireSecurity = authorizeRoles('security');
const requireMessManager = authorizeRoles('messmanager');
const requireStaff = authorizeRoles('staff');
const requireAccountant = authorizeRoles('accountant');

// Admin or Warden authorization
const requireAdminOrWarden = authorizeRoles('admin', 'warden');

// Admin, Warden, or Security authorization
const requireAdminOrWardenOrSecurity = authorizeRoles('admin', 'warden', 'security');

// Student-specific authorization (can only access their own data)
const requireStudentOrHigher = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: 'Authentication required',
      error: 'NO_USER'
    });
  }

  const userRole = req.user.role ? req.user.role.toLowerCase() : '';

  // Allow admin, warden, and the student themselves
  if (['admin', 'warden'].includes(userRole)) {
    return next();
  }

  if (userRole === 'student') {
    // Check if the student is accessing their own data
    const requestedUserId = req.params.userId || req.params.id;
    if (requestedUserId && requestedUserId !== req.user.id.toString()) {
      return res.status(403).json({
        message: 'Students can only access their own data',
        error: 'STUDENT_ACCESS_DENIED'
      });
    }
    return next();
  }

  return res.status(403).json({
    message: 'Insufficient permissions',
    error: 'INSUFFICIENT_PERMISSIONS'
  });
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  requireAdmin,
  requireWarden,
  requireSecurity,
  requireMessManager,
  requireStaff,
  requireAccountant,
  requireAdminOrWarden,
  requireAdminOrWardenOrSecurity,
  requireStudentOrHigher
};
