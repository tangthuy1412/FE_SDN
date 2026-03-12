const express = require('express');
const router = express.Router();
const axios = require('axios');

// GET register page
router.get('/register', (req, res) => {
  res.render('auth/register');
});

// POST register
router.post('/register', async (req, res) => {
  try {

    await axios.post(
      'http://localhost:3443/users/register',
      {
        username: req.body.username,
        password: req.body.password,
        admin: req.body.admin === "true"
      }
    );

    res.redirect('/login');

  } catch (err) {
    res.render('auth/register', {
      error: 'Register failed'
    });
  }
});

module.exports = router;