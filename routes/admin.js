const express = require('express');
const router = express.Router();
const axios = require('axios');

const API = process.env.API_URL + '/users';

/* ==============================
   AUTH HEADER
============================== */
function authHeader(req) {
  return {
    headers: {
      Authorization: `Bearer ${req.session.token}`
    }
  };
}

/* ==============================
   LOGIN MIDDLEWARE
============================== */
function requireLogin(req, res, next) {
  if (!req.session.token) {
    return res.redirect('/login');
  }
  next();
}
router.get('/users', requireLogin, async (req, res) => {
  try {
    const { data } = await axios.get(API, authHeader(req));

    res.render('admin/users', {
      users: data
    });

  } catch (err) {
    res.status(403).send('Access denied');
  }
});

module.exports = router;