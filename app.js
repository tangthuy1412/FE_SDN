require('dotenv').config();
const express = require('express');
const methodOverride = require('method-override');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');
const jwt = require('jsonwebtoken');

const app = express();

/* ===== SESSION CONFIG (ONLY ONCE) ===== */
app.use(session({
  secret: process.env.SECRET_KEY || 'secretKey123',
  resave: false,
  saveUninitialized: false
}));

app.use(flash());

app.use((req, res, next) => {
  res.locals.error = req.flash('error');
  res.locals.success = req.flash('success');
  next();
});

/* ===== BODY PARSER ===== */
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

/* ===== DECODE TOKEN ===== */
app.use((req, res, next) => {
  res.locals.currentUser = null;

  if (req.session.token) {
    try {
      const decoded = jwt.verify(
        req.session.token,
        process.env.SECRET_KEY
      );

      res.locals.currentUser = decoded;
    } catch (err) {
      req.session.destroy();
    }
  }

  next();
});

/* ===== VIEW ENGINE ===== */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

/* ===== ROUTES ===== */
app.use('/', require('./routes/index'));
app.use('/quizzes', require('./routes/quiz.route'));
app.use('/questions', require('./routes/question.route'));
app.use('/', require('./routes/login'));
app.use('/', require('./routes/register'));
app.use('/admin', require('./routes/admin'));
module.exports = app;