const express = require('express');
const router = express.Router();
const axios = require('axios');

const API_URL = process.env.API_URL || 'https://be-sdn-9yq8.onrender.com';

// GET register page
router.get('/register', (req, res) => {
  res.render('auth/register');
});

// POST register
router.post('/register', async (req, res) => {
  try {
    await axios.post(
      `${API_URL}/users/register`,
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
