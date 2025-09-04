const User = require('../models/User');

// Validate email format
function validateEmail(email) {
  if (!email) {
    return { valid: false, message: 'Email is required' };
  }

  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please enter a valid email address' };
  }

  return { valid: true };
}

// Validate password strength
function validatePassword(password) {
  if (!password) {
    return { valid: false, message: 'Password is required' };
  }

  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long' };
  }

  // Check for at least one uppercase, one lowercase, and one number
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);

  if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
    return {
      valid: false,
      message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    };
  }

  return { valid: true };
}

// Validate name
function validateName(name) {
  if (!name) {
    return { valid: false, message: 'Name is required' };
  }

  if (name.trim().length < 2) {
    return { valid: false, message: 'Name must be at least 2 characters long' };
  }

  if (name.length > 50) {
    return { valid: false, message: 'Name cannot exceed 50 characters' };
  }

  // Check for valid characters (letters, spaces, hyphens, apostrophes)
  const nameRegex = /^[a-zA-Z\s\-']+$/;
  if (!nameRegex.test(name)) {
    return { valid: false, message: 'Name can only contain letters, spaces, hyphens, and apostrophes' };
  }

  return { valid: true };
}

// Validate role using User model
function validateRole(role) {
  if (!role) {
    return { valid: true }; // Optional, will default to Student
  }

  if (!User.isValidRole(role)) {
    const validRoles = User.getValidRoles();
    return {
      valid: false,
      message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
    };
  }

  return { valid: true };
}

// Validate student ID
function validateStudentId(studentId, role) {
  if (role === 'Student' && !studentId) {
    return { valid: false, message: 'Student ID is required for students' };
  }

  if (studentId && studentId.length > 20) {
    return { valid: false, message: 'Student ID cannot exceed 20 characters' };
  }

  return { valid: true };
}

// Validate phone number
function validatePhone(phone) {
  if (!phone) {
    return { valid: true }; // Optional
  }

  const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
  if (!phoneRegex.test(phone)) {
    return { valid: false, message: 'Please enter a valid phone number' };
  }

  return { valid: true };
}

// Validate room number
function validateRoomNumber(roomNumber) {
  if (!roomNumber) {
    return { valid: true }; // Optional
  }

  if (roomNumber.length > 10) {
    return { valid: false, message: 'Room number cannot exceed 10 characters' };
  }

  return { valid: true };
}

// Validate user permissions for a specific action
function validatePermissions(user, resource, action = 'read') {
  if (!user || !user.role) {
    return { valid: false, message: 'User authentication required' };
  }

  if (!user.canAccess(resource, action)) {
    return {
      valid: false,
      message: `Insufficient permissions to ${action} ${resource}`,
      userRole: user.role
    };
  }

  return { valid: true };
}

// Validate user registration data
function validateUserRegistration(data) {
  const errors = [];

  const nameValidation = validateName(data.name);
  if (!nameValidation.valid) {
    errors.push(nameValidation.message);
  }

  const emailValidation = validateEmail(data.email);
  if (!emailValidation.valid) {
    errors.push(emailValidation.message);
  }

  const passwordValidation = validatePassword(data.password);
  if (!passwordValidation.valid) {
    errors.push(passwordValidation.message);
  }

  const roleValidation = validateRole(data.role);
  if (!roleValidation.valid) {
    errors.push(roleValidation.message);
  }

  const studentIdValidation = validateStudentId(data.studentId, data.role);
  if (!studentIdValidation.valid) {
    errors.push(studentIdValidation.message);
  }

  const phoneValidation = validatePhone(data.phone);
  if (!phoneValidation.valid) {
    errors.push(phoneValidation.message);
  }

  const roomValidation = validateRoomNumber(data.roomNumber);
  if (!roomValidation.valid) {
    errors.push(roomValidation.message);
  }

  return {
    valid: errors.length === 0,
    errors: errors,
    message: errors.length > 0 ? errors.join('; ') : 'Validation successful'
  };
}

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validateRole,
  validateStudentId,
  validatePhone,
  validateRoomNumber,
  validatePermissions,
  validateUserRegistration
};
