const express = require('express');
const router = express.Router();
const axios = require('axios');
const API_URL = process.env.API_URL || 'https://be-sdn-9yq8.onrender.com';
// GET login
router.get('/login', (req, res) => {
  res.render('auth/login', { error: null });
});

// POST login
router.post('/login', async (req, res) => {
  try {
    const response = await axios.post(
        `${API_URL}/users/login`,
        {
        username: req.body.username,
        password: req.body.password
      }
    );

    // Lưu token vào session
    req.session.token = response.data.token;
req.session.user = response.data.user;
    res.redirect('/quizzes');

  } catch (err) {
    res.render('auth/login', { error: 'Invalid credentials' });
  }
});

// POST logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;