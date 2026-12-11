var express = require('express');
var router = express.Router();

const posts = [
  {
    id: '1',
    title: 'Introducing CoBreath Heart',
    date: 'Oct 28, 2026',
    category: 'Product News',
    image: '/images/product-hero.png',
    content: 'CoBreath Heart is a thoughtfully designed breathing companion that brings mindful breathing into everyday life.'
  },
  {
    id: '2',
    title: 'CoBreath in the Classroom',
    date: 'Nov 15, 2026',
    category: 'Program Update',
    image: '/images/program-school.png',
    content: 'CoBreath explores opportunities to introduce mindful breathing into everyday classroom routines.'
  },
  {
    id: '3',
    title: 'Mindful Breathing in Everyday Life',
    date: 'Nov 20, 2026',
    category: 'Wellness',
    image: '/images/wellbeing.png',
    content: 'Taking a moment to pause and breathe can be part of an everyday mindful living routine.'
  },
  {
    id: '4',
    title: 'Exploring Mindful Moments',
    date: 'Nov 25, 2026',
    category: 'Community',
    image: '/images/calm.png',
    content: 'CoBreath aims to bring mindful breathing experiences to different communities and everyday settings.'
  }
];

router.get('/', function(req, res, next) {
  res.render('index', { title: 'CoBreath' });
});

router.get('/product', function(req, res, next) {
  res.render('product', { title: 'Our Product' });
});

router.get('/news', function(req, res, next) {
  res.render('news', {
    title: 'News & Programs',
    posts: posts,
    isPreview: true
  });
});

router.get('/news/:id', function(req, res, next) {

  const post = posts.find(
    item => item.id === req.params.id
  );

  if (!post) {
    const err = new Error('News article not found');
    err.status = 404;
    return next(err);
  }

  res.render('news-detail', {
    title: post.title,
    post: post,
    isPreview: true
  });

});

router.get('/contact', function(req, res, next) {
  res.render('contact', { title: 'Contact Us' });
});

router.get('/admin', function(req, res, next) {
  res.render('admin/login', {
    title: 'Admin Login'
  });
});

// Temporary dashboard preview for local development

router.get('/admin/preview', function(req, res, next) {

  if (req.app.get('env') !== 'development') {
    return next();
  }

  res.render('admin/dashboard', {
    title: 'Admin Dashboard',
    posts: posts
  });

});

module.exports = router;