const {
  upload,
  saveImage,
  deleteImage
} = require('../middleware/upload');

const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { rateLimit } = require('express-rate-limit');

const Admin = require('../models/Admin');
const Post = require('../models/Post');
const requireAdmin = require('../middleware/requireAdmin');

const {
  validateUsername,
  validatePassword,
  validatePost
} = require('../utils/validation');

const router = express.Router();

const categories = Post.schema.path('category').enumValues;

// Login rate limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many login attempts. Please try again later.'
});

// CSRF token
function getCsrfToken(req) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }

  return req.session.csrfToken;
}

function verifyCsrf(req, res, next) {
  const token = req.body?._csrf;

  if (
    typeof token !== 'string' ||
    !req.session.csrfToken ||
    token !== req.session.csrfToken
  ) {
    return res.status(403).send('Invalid security token.');
  }

  next();
}

// Login page
router.get('/', function(req, res) {
  if (req.session.adminId) {
    return res.redirect('/admin/dashboard');
  }

  res.render('admin/login', {
    title: 'Admin Login',
    error: null,
    csrfToken: getCsrfToken(req)
  });
});

// Login
router.post('/login', loginLimiter, verifyCsrf, async function(req, res, next) {
  try {
    const { username, password } = req.body || {};

    function loginFailed() {
      return res.status(401).render('admin/login', {
        title: 'Admin Login',
        error: 'Invalid username or password.',
        csrfToken: getCsrfToken(req)
      });
    }

    if (
      !validateUsername(username) ||
      !validatePassword(password)
    ) {
      return loginFailed();
    }

    const admin = await Admin.findOne({
      username: username.trim().toLowerCase()
    }).select('+passwordHash');

    if (!admin) {
      return loginFailed();
    }

    const isValid = await bcrypt.compare(
      password,
      admin.passwordHash
    );

    if (!isValid) {
      return loginFailed();
    }

    req.session.regenerate(function(err) {
      if (err) return next(err);

      req.session.adminId = admin._id.toString();
      req.session.username = admin.username;

      req.session.save(function(err) {
        if (err) return next(err);

        res.redirect('/admin/dashboard');
      });
    });

  } catch (error) {
    next(error);
  }
});

// Dashboard - READ
router.get('/dashboard', requireAdmin, async function(req, res, next) {
  try {
    const posts = await Post.find().sort({ date: -1 }).lean();

    res.set('Cache-Control', 'no-store');

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      username: req.session.username,
      posts: posts,
      categories: categories,
      csrfToken: getCsrfToken(req)
    });

  } catch (error) {
    next(error);
  }
});

// CREATE
router.post('/news', requireAdmin, upload.single('image'), verifyCsrf, async function(req, res, next) {
  let image = '';

  try {
    if (!validatePost(req.body, categories)) {
      return res.status(400).send('Invalid post information.');
    }

    image = saveImage(req.file);

    await Post.create({
      title: req.body.title,
      category: req.body.category,
      date: req.body.date,
      content: req.body.content,
      image: image
    });

  } catch (error) {
    try {
      deleteImage(image);
    } catch (cleanupError) {
      console.error('Image cleanup failed.');
    }

    return next(error);
  }

  res.redirect('/admin/dashboard');
});

// Edit page
router.get('/news/:id/edit', requireAdmin, async function(req, res, next) {
  try {
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) {
      return res.status(404).send('Post not found.');
    }

    const post = await Post.findById(req.params.id).lean();

    if (!post) {
      return res.status(404).send('Post not found.');
    }

    res.set('Cache-Control', 'no-store');

    res.render('admin/edit', {
      title: 'Edit Update',
      post: post,
      categories: categories,
      csrfToken: getCsrfToken(req)
    });

  } catch (error) {
    next(error);
  }
});

// UPDATE
router.post('/news/:id/edit', requireAdmin, upload.single('image'), verifyCsrf, async function(req, res, next) {
  let newImage = '';
  let oldImage = '';

  try {
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) {
      return res.status(404).send('Post not found.');
    }

    if (!validatePost(req.body, categories)) {
      return res.status(400).send('Invalid post information.');
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).send('Post not found.');
    }

    oldImage = post.image;

    post.title = req.body.title;
    post.category = req.body.category;
    post.date = req.body.date;
    post.content = req.body.content;

    if (req.file) {
      newImage = saveImage(req.file);
      post.image = newImage;
    }

    await post.save();

  } catch (error) {
    try {
      deleteImage(newImage);
    } catch (cleanupError) {
      console.error('Image cleanup failed.');
    }

    return next(error);
  }

  if (newImage) {
    try {
      deleteImage(oldImage);
    } catch (error) {
      console.error('Old image cleanup failed.');
    }
  }

  res.redirect('/admin/dashboard');
});

// DELETE
router.post('/news/:id/delete', requireAdmin, verifyCsrf, async function(req, res, next) {
  try {
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) {
      return res.status(404).send('Post not found.');
    }

    const post = await Post.findByIdAndDelete(req.params.id);

    if (!post) {
      return res.status(404).send('Post not found.');
    }

    try {
      deleteImage(post.image);
    } catch (error) {
      console.error('Image cleanup failed.');
    }

    res.redirect('/admin/dashboard');

  } catch (error) {
    next(error);
  }
});

// Admin Signup page
router.get('/signup', requireAdmin, function(req, res) {

  res.set('Cache-Control', 'no-store');

  res.render('admin/signup', {
    title: 'Create Admin Account',
    error: null,
    success: null,
    csrfToken: getCsrfToken(req)
  });

});

// Admin Signup
router.post('/signup', requireAdmin, verifyCsrf, async function(req, res, next) {

  const { username, password, confirmPassword } = req.body || {};

  res.set('Cache-Control', 'no-store');

  function signupFailed(message, status = 400) {
    return res.status(status).render('admin/signup', {
      title: 'Create Admin Account',
      error: message,
      success: null,
      csrfToken: getCsrfToken(req)
    });
  }

  try {

    // Username validation
    if (!validateUsername(username)) {
      return signupFailed(
        'Username must contain 4–30 letters, numbers, or underscores.'
      );
    }

    // Password validation
    if (!validatePassword(password)) {
      return signupFailed(
        'Password must contain at least 12 characters and no more than 72 bytes.'
      );
    }

    // Confirm password
    if (password !== confirmPassword) {
      return signupFailed('Passwords do not match.');
    }

    const normalizedUsername = username.trim().toLowerCase();

    // Check existing username
    const existingAdmin = await Admin.findOne({
      username: normalizedUsername
    });

    if (existingAdmin) {
      return signupFailed('This username already exists.', 409);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create administrator
    await Admin.create({
      username: normalizedUsername,
      passwordHash: passwordHash
    });

    res.render('admin/signup', {
      title: 'Create Admin Account',
      error: null,
      success: 'New administrator account created successfully.',
      csrfToken: getCsrfToken(req)
    });

  } catch (error) {

    if (error.code === 11000) {
      return signupFailed('This username already exists.', 409);
    }

    next(error);

  }

});

// Logout
router.post('/logout', requireAdmin, verifyCsrf, function(req, res, next) {
  req.session.destroy(function(err) {
    if (err) return next(err);

    res.clearCookie('cobreath.sid');
    res.redirect('/admin');
  });
});

module.exports = router;