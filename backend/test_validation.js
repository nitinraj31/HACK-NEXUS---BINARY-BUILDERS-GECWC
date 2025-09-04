const { validateEmail, validatePassword, validateOTP, validateName, validateRole } = require('./utils/validation');
console.log('Loaded validation functions from:', require.resolve('./utils/validation'));

// Test cases
console.log('Testing validation functions...');

// Email validation
console.log('Email validation:');
console.log('valid@example.com:', validateEmail('valid@example.com'));
console.log('invalid-email:', validateEmail('invalid-email'));
console.log(':', validateEmail(''));

// Password validation
console.log('\nPassword validation:');
console.log('password123:', validatePassword('password123'));
console.log('123:', validatePassword('123'));
console.log(':', validatePassword(''));

// OTP validation
console.log('\nOTP validation:');
console.log('123456:', validateOTP('123456'));
console.log('12345:', validateOTP('12345'));
console.log('abc123:', validateOTP('abc123'));
console.log(':', validateOTP(''));

// Name validation
console.log('\nName validation:');
console.log('John Doe:', validateName('John Doe'));
console.log('A:', validateName('A'));
console.log(':', validateName(''));

// Role validation
console.log('\nRole validation:');
console.log('Student:', validateRole('Student'));
console.log('Admin:', validateRole('Admin'));
console.log('InvalidRole:', validateRole('InvalidRole'));
console.log(':', validateRole(''));

console.log('\nValidation tests completed.');
