var express = require('express');
var router = express.Router();

const Post = require('../models/Post');
const nodemailer = require('nodemailer');
const { rateLimit } = require('express-rate-limit');

const { validateEmail } = require('../utils/validation');

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: Number(process.env.SMTP_PORT) === 465,
  requireTLS: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Contact rate limiter
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: function(req, res) {
    res.status(429).render('contact', {
      title: 'Contact Us',
      success: null,
      error: 'Too many messages. Please try again later.'
    });
  }
});

// Home
router.get('/', function(req, res, next) {
  res.render('index', {
    title: 'CoBreath'
  });
});

// Product
router.get('/product', function(req, res, next) {
  res.render('product', {
    title: 'Our Product'
  });
});

// Format post for public pages
function formatPost(post) {
  return {
    id: post._id.toString(),
    title: post.title,
    category: post.category,
    date: new Date(post.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    }),
    content: post.content,
    image: post.image || '/images/calm.png'
  };
}

// News
router.get('/news', async function(req, res, next) {
  try {
    const posts = await Post.find().sort({ date: -1 }).lean();

    res.render('news', {
      title: 'News & Programs',
      posts: posts.map(formatPost),
      isPreview: false
    });

  } catch (error) {
    next(error);
  }
});

// News detail
router.get('/news/:id', async function(req, res, next) {
  try {
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) {
      const err = new Error('News article not found');
      err.status = 404;
      return next(err);
    }

    const post = await Post.findById(req.params.id).lean();

    if (!post) {
      const err = new Error('News article not found');
      err.status = 404;
      return next(err);
    }

    res.render('news-detail', {
      title: post.title,
      post: formatPost(post),
      isPreview: false
    });

  } catch (error) {
    next(error);
  }
});

// Contact
router.get('/contact', function(req, res, next) {
  res.render('contact', {
    title: 'Contact Us',
    success: req.query.sent === 'true'
      ? 'Thank you! Your message has been sent.'
      : null,
    error: null
  });
});

// Send contact message
router.post('/contact', contactLimiter, async function(req, res) {

  const { name, email, subject, message } = req.body || {};

  const allowedSubjects = [
    '',
    'General Inquiry',
    'Product Inquiry',
    'Education Programs',
    'Public Safety Programs',
    'Healthcare Programs',
    'Partnership Opportunities',
    'Other'
  ];

  // Server-side validation
  if (
    typeof name !== 'string' ||
    !validateEmail(email) ||
    typeof subject !== 'string' ||
    typeof message !== 'string' ||
    !name.trim() ||
    !message.trim() ||
    name.length > 100 ||
    message.length > 3000 ||
    !allowedSubjects.includes(subject)
  ) {
    return res.status(400).render('contact', {
      title: 'Contact Us',
      success: null,
      error: 'Please check your information and try again.'
    });
  }

  try {

    await transporter.sendMail({
      from: {
        name: 'CoBreath Website',
        address: process.env.SMTP_USER
      },
      to: process.env.CONTACT_EMAIL,
      replyTo: {
        address: email.trim()
      },
      subject: 'CoBreath Inquiry: ' + (subject || 'General Inquiry'),
      text:
        'New message from the CoBreath website\n\n' +
        'Name: ' + name.trim() + '\n' +
        'Email: ' + email.trim() + '\n' +
        'Subject: ' + (subject || 'General Inquiry') + '\n\n' +
        'Message:\n' + message.trim()
    });

    res.redirect('/contact?sent=true');

  } catch (error) {

    console.error('Email sending failed:', error.code || error.name);

    res.status(500).render('contact', {
      title: 'Contact Us',
      success: null,
      error: 'Unable to send your message. Please try again later.'
    });

  }
});

module.exports = router;