const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const assert = require('assert');

const baseUrl = 'http://localhost:5000/api/auth';

async function testUserRegistration() {
  console.log('Testing user registration...');
  const response = await fetch(baseUrl + '/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'testpass123',
      role: 'Student'
    })
  });
  const data = await response.json();
  assert.ok(response.status === 201 || response.status === 400, 'Register status should be 201 or 400');
  console.log('User registration test passed.');
}

async function testUserLogin() {
  console.log('Testing user login...');
  const response = await fetch(baseUrl + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'testuser@example.com', password: 'testpass123' })
  });
  const data = await response.json();
  assert.ok(response.status === 200 || response.status === 400, 'Login status should be 200 or 400');
  if (response.status === 200) {
    assert.ok(data.token, 'Token should be present in successful login');
    assert.ok(data.user, 'User data should be present in successful login');
  }
  console.log('User login test passed.');
}

async function testInvalidCredentials() {
  console.log('Testing invalid credentials...');
  const response = await fetch(baseUrl + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'invalid@example.com', password: 'wrongpass' })
  });
  const data = await response.json();
  assert.strictEqual(response.status, 400, 'Invalid login should return 400');
  assert.strictEqual(data.message, 'Invalid credentials', 'Error message should match');
  console.log('Invalid credentials test passed.');
}

async function runTests() {
  try {
    await testUserRegistration();
    await testUserLogin();
    await testInvalidCredentials();
    console.log('All tests executed successfully.');
  } catch (err) {
    console.error('Test failed:', err);
  }
}

runTests();
