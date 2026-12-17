require('dotenv').config();

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var helmet = require('helmet');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var adminRouter = require('./routes/admin');

var session = require('express-session');
var MongoStore = require('connect-mongo').default;

var app = express();

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        "https://unpkg.com"
      ],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://fonts.googleapis.com"
      ],
      fontSrc: [
        "'self'",
        "https://fonts.gstatic.com"
      ],
      imgSrc: [
        "'self'",
        "data:",
        "blob:"
      ],
      upgradeInsecureRequests:
        process.env.NODE_ENV === 'production' ? [] : null
    }
  },
  strictTransportSecurity:
    process.env.NODE_ENV === 'production'
}));

// Request logging
app.use(logger('dev'));

// Request payload limits
app.use(express.json({
  limit: '50kb'
}));

app.use(express.urlencoded({
  extended: false,
  limit: '50kb',
  parameterLimit: 20
}));

app.use(cookieParser());

// Session security
app.use(session({
  name: 'cobreath.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: 'sessions'
  }),
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 60 * 1000
  }
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

app.use('/vue', express.static(
  path.join(__dirname, 'node_modules/vue/dist')
));

// Current page
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});

// Routes
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/admin', adminRouter);

// Catch 404
app.use(function(req, res, next) {
  next(createError(404));
});

// Error handler
app.use(function(err, req, res, next) {

  const status = err.status || 500;

  res.locals.message =
    status === 500
      ? 'Something went wrong.'
      : err.message;

  res.locals.error =
    req.app.get('env') === 'development' ? err : {};

  res.status(status);
  res.render('error');
});

module.exports = app;