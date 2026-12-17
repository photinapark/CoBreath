function validateUsername(username) {
  return (
    typeof username === 'string' &&
    /^[a-z0-9_]{4,30}$/.test(username.trim().toLowerCase())
  );
}

function validatePassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 12 &&
    Buffer.byteLength(password, 'utf8') <= 72
  );
}

function validatePost(body = {}, categories = []) {
  const { title, category, date, content } = body;

  if (
    typeof title !== 'string' ||
    typeof category !== 'string' ||
    typeof date !== 'string' ||
    typeof content !== 'string'
  ) {
    return false;
  }

  return (
    title.trim().length > 0 &&
    title.trim().length <= 150 &&
    categories.includes(category) &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !isNaN(Date.parse(date)) &&
    content.trim().length > 0 &&
    content.trim().length <= 10000
  );
}

function validateEmail(email) {
  return (
    typeof email === 'string' &&
    email.length <= 254 &&
    /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/.test(email.trim())
  );
}

module.exports = {
  validateUsername,
  validatePassword,
  validatePost,
  validateEmail
};