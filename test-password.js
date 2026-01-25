const bcrypt = require('bcryptjs');

// Test if a password matches the hash
async function testPassword(password, hash) {
  try {
    const matches = await bcrypt.compare(password, hash);
    return matches;
  } catch (error) {
    return false;
  }
}

// Your hash
const hash = '$2a$10$G/R9OTj3Dz3cuukGRORn.erUNSw80iPKf7Qg.HV/PhyqF/rqKVBIe';

// Test common passwords
const commonPasswords = [
  'password',
  'password123',
  '123456',
  'wael123',
  'mypassword',
  'admin',
  'test123',
  'qwerty'
];

async function testCommonPasswords() {
  console.log('Testing common passwords...');
  
  for (const password of commonPasswords) {
    const matches = await testPassword(password, hash);
    if (matches) {
      console.log(`✅ FOUND: Password is "${password}"`);
      return;
    } else {
      console.log(`❌ Not: ${password}`);
    }
  }
  
  console.log('❌ None of the common passwords match.');
  console.log('You need to reset the password manually.');
}

testCommonPasswords();