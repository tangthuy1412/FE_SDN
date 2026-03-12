const express = require('express');
const axios = require('axios');
const router = express.Router();

const API = 'http://localhost:3443/questions';

// CREATE BY QUIZ — PHẢI ĐẶT TRƯỚC
router.get('/create/:quizId', async (req, res) => {
  const { quizId } = req.params;

  // ⚠ API NÀY ĐANG SAI (xem lỗi #2)
  const { data } = await axios.get(`http://localhost:3443/quizzes/${quizId}`);

  res.render('questions/create', { quiz: data });
});

// CREATE FORM
router.get('/create', (req, res) => {
  res.render('questions/create');
});

// LIST
router.get('/', async (req, res) => {
  const { data } = await axios.get(API);
  res.render('questions/list', { questions: data });
});

// EDIT FORM
router.get('/:id/edit', async (req, res) => {
  const { data } = await axios.get(`${API}/${req.params.id}`);
  res.render('questions/edit', { question: data });
});
// DETAILS
router.get('/:id', async (req, res) => {
  const { data: question } = await axios.get(`${API}/${req.params.id}`);
  res.render('questions/details', { question });
});

// CREATE
router.post('/', async (req, res) => {
  await axios.post(API, req.body);
  res.redirect('/questions');
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    await axios.put(
      `${API}/${req.params.id}`,
      req.body,
      {
        headers: {
          Authorization: `Bearer ${req.session.token}`
        }
      }
    );

    res.redirect('/questions/' + req.params.id);

  } catch (err) {
    console.log("STATUS:", err.response?.status);
    console.log("DATA:", err.response?.data);
    res.status(500).send("Update failed");
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    await axios.delete(
      `${API}/${req.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${req.session.token}`
        }
      }
    );

    res.redirect('/questions');

  } catch (err) {
    console.log("STATUS:", err.response?.status);
    console.log("DATA:", err.response?.data);
    res.status(500).send("Delete failed");
  }
});

module.exports = router;
