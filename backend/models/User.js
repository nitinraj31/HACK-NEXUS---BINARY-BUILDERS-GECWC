const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define valid roles
const VALID_ROLES = ['Student', 'Admin', 'Staff', 'Warden', 'Accountant', 'Security', 'MessManager'];
const ROLE_HIERARCHY = {
  'Student': 1,
  'Staff': 2,
  'Security': 2,
  'MessManager': 2,
  'Accountant': 2,
  'Warden': 3,
  'Admin': 4
};

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  role: {
    type: String,
    required: [true, 'Role is required'],
    enum: {
      values: VALID_ROLES,
      message: `Role must be one of: ${VALID_ROLES.join(', ')}`
    },
    default: 'Student'
  },
  studentId: {
    type: String,
    required: function() {
      return this.role === 'Student';
    },
    sparse: true,
    unique: true
  },
  roomNumber: {
    type: String,
    trim: true
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
  },
  address: {
    type: String,
    trim: true
  },
  // AI-powered room recommendation preferences
  preferences: {
    studyHabits: {
      type: String,
      enum: ['Early Bird', 'Night Owl', 'Flexible'],
      default: 'Flexible'
    },
    noiseTolerance: {
      type: String,
      enum: ['Very Quiet', 'Moderate', 'Social'],
      default: 'Moderate'
    },
    cleanliness: {
      type: String,
      enum: ['Very Clean', 'Moderate', 'Relaxed'],
      default: 'Moderate'
    },
    socialLevel: {
      type: String,
      enum: ['Introvert', 'Ambivert', 'Extrovert'],
      default: 'Ambivert'
    },
    roomType: {
      type: String,
      enum: ['Single', 'Shared', 'Suite'],
      default: 'Shared'
    },
    amenities: [{
      type: String,
      enum: ['AC', 'WiFi', 'Laundry', 'Gym', 'Study Room', 'Kitchen']
    }],
    budget: {
      type: String,
      enum: ['Budget', 'Standard', 'Premium'],
      default: 'Standard'
    },
    location: {
      type: String,
      enum: ['Near Entrance', 'Central', 'Quiet Area', 'Near Facilities'],
      default: 'Central'
    }
  },
  // Gamification fields
  achievements: [{
    badge: String,
    earnedAt: Date,
    points: Number
  }],
  totalPoints: {
    type: Number,
    default: 0
  },
  referralCode: {
    type: String,
    unique: true,
    sparse: true
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  }
}, {
  timestamps: true
});

// Virtual for account lock
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();

  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw error;
  }
};

// Method to check role permissions
userSchema.methods.hasPermission = function(requiredRole) {
  const userLevel = ROLE_HIERARCHY[this.role] || 0;
  const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0;
  return userLevel >= requiredLevel;
};

// Method to get role level
userSchema.methods.getRoleLevel = function() {
  return ROLE_HIERARCHY[this.role] || 0;
};

// Method to check if user can access resource
userSchema.methods.canAccess = function(resource, action = 'read') {
  const permissions = {
    'users': {
      'read': ['Admin', 'Warden', 'Staff'],
      'write': ['Admin', 'Warden'],
      'delete': ['Admin']
    },
    'rooms': {
      'read': ['Admin', 'Warden', 'Staff', 'Security'],
      'write': ['Admin', 'Warden'],
      'delete': ['Admin']
    },
    'complaints': {
      'read': ['Admin', 'Warden', 'Staff', 'Security'],
      'write': ['Admin', 'Warden', 'Staff'],
      'delete': ['Admin', 'Warden']
    },
    'payments': {
      'read': ['Admin', 'Warden', 'Accountant'],
      'write': ['Admin', 'Accountant'],
      'delete': ['Admin']
    },
    'security': {
      'read': ['Admin', 'Warden', 'Security'],
      'write': ['Admin', 'Security'],
      'delete': ['Admin']
    },
    'mess': {
      'read': ['Admin', 'Warden', 'MessManager', 'Staff'],
      'write': ['Admin', 'MessManager'],
      'delete': ['Admin']
    }
  };

  const resourcePerms = permissions[resource];
  if (!resourcePerms) return false;

  const allowedRoles = resourcePerms[action];
  if (!allowedRoles) return false;

  return allowedRoles.includes(this.role);
};

// Static method to validate role
userSchema.statics.isValidRole = function(role) {
  return VALID_ROLES.includes(role);
};

// Static method to get all valid roles
userSchema.statics.getValidRoles = function() {
  return [...VALID_ROLES];
};

// Static method to get role hierarchy
userSchema.statics.getRoleHierarchy = function() {
  return { ...ROLE_HIERARCHY };
};

// Method to update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save();
};

// Method to handle failed login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };

  // Lock account after 5 failed attempts for 2 hours
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = {
      lockUntil: Date.now() + 2 * 60 * 60 * 1000 // 2 hours
    };
  }

  return this.updateOne(updates);
};

// Method to reset login attempts on successful login
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 },
    $set: { lastLogin: new Date() }
  });
};

// Index for better performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ studentId: 1 });
userSchema.index({ isActive: 1 });

module.exports = mongoose.model('User', userSchema);
