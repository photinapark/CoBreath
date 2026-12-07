var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'CoBreath' });
});

router.get('/product', function(req, res, next) {
  res.render('product', { title: 'Our Product' });
});

router.get('/news', function(req, res, next) {
  res.render('news', { title: 'News & Programs' });
});

router.get('/contact', function(req, res, next) {
  res.render('contact', { title: 'Contact Us' });
});

module.exports = router;
