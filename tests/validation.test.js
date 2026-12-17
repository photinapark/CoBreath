const {
  validateUsername,
  validatePassword,
  validatePost,
  validateEmail
} = require('../utils/validation');

describe('Username Validation', () => {

  test('accepts a valid username', () => {
    expect(validateUsername('test_admin')).toBe(true);
  });

  test('rejects a short username', () => {
    expect(validateUsername('abc')).toBe(false);
  });

  test('rejects special characters', () => {
    expect(validateUsername('admin@123')).toBe(false);
  });

  test('rejects an object instead of a string', () => {
    expect(validateUsername({ username: 'admin' })).toBe(false);
  });

});

describe('Password Validation', () => {

  test('accepts a valid password', () => {
    expect(validatePassword('Example!12345')).toBe(true);
  });

  test('rejects a short password', () => {
    expect(validatePassword('abc123')).toBe(false);
  });

  test('rejects a password longer than 72 bytes', () => {
    expect(validatePassword('a'.repeat(73))).toBe(false);
  });

  test('rejects an empty password', () => {
    expect(validatePassword('')).toBe(false);
  });

});

describe('News Post Validation', () => {

  const categories = [
    'Product News',
    'Program Update',
    'Education'
  ];

  const validPost = {
    title: 'CoBreath Update',
    category: 'Product News',
    date: '2026-12-16',
    content: 'A new update from CoBreath.'
  };

  test('accepts a valid post', () => {
    expect(validatePost(validPost, categories)).toBe(true);
  });

  test('rejects an empty title', () => {
    expect(validatePost({
      ...validPost,
      title: ''
    }, categories)).toBe(false);
  });

  test('rejects an invalid category', () => {
    expect(validatePost({
      ...validPost,
      category: 'Invalid Category'
    }, categories)).toBe(false);
  });

  test('rejects an invalid date', () => {
    expect(validatePost({
      ...validPost,
      date: 'invalid-date'
    }, categories)).toBe(false);
  });

  test('rejects empty content', () => {
    expect(validatePost({
      ...validPost,
      content: ''
    }, categories)).toBe(false);
  });

  test('rejects content exceeding the limit', () => {
    expect(validatePost({
      ...validPost,
      content: 'a'.repeat(10001)
    }, categories)).toBe(false);
  });

});

describe('Email Validation', () => {

  test('accepts a valid email', () => {
    expect(validateEmail('visitor@example.com')).toBe(true);
  });

  test('rejects an invalid email', () => {
    expect(validateEmail('invalid-email')).toBe(false);
  });

  test('rejects an empty email', () => {
    expect(validateEmail('')).toBe(false);
  });

});