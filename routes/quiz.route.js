const express = require('express');
const axios = require('axios');
const router = express.Router();
const API_URL = process.env.API_URL || 'https://be-sdn-9yq8.onrender.com';
const QUIZZES_API = `${API_URL}/quizzes`;
const QUESTIONS_API = `${API_URL}/questions`;

const API = 'http://localhost:3443/quizzes';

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

/* ==============================
   HANDLE 401
============================== */
function handleError(err, req, res, fallbackMessage) {

  if (err.response?.status === 401) {
    req.session.destroy();
    return res.redirect('/login');
  }

  const message =
    err.response?.data?.message || fallbackMessage;

  req.flash('error', message);

  return res.redirect('back');
}

/* ==============================
   LIST (PUBLIC)
============================== */
router.get('/', async (req, res) => {
  try {
    const { data } = await axios.get(QUIZZES_API);
    res.render('quiz/list', { quizzes: data });
  } catch (err) {
    handleError(err, req, res, "Cannot load quizzes");
  }
});

/* ==============================
   CREATE FORM
============================== */
router.get('/create', requireLogin, (req, res) => {
  res.render('quiz/create');
});

/* ==============================
   CREATE
============================== */
router.post('/', requireLogin, async (req, res) => {
  try {
    await axios.post(QUIZZES_API, req.body, authHeader(req));
    res.redirect('/quizzes');
  } catch (err) {
    handleError(err, req, res, "Create failed");
  }
});

/* ==============================
   EDIT FORM
============================== */
router.get('/:id/edit', requireLogin, async (req, res) => {
  try {
    const { data } = await axios.get(
      `${QUIZZES_API}/${req.params.id}`,
      authHeader(req)
    );

    const user = req.session.user;

    const isAdmin = user.admin === true;

    const authorId =
      typeof data.author === 'object'
        ? data.author._id
        : data.author;

    const isAuthor =
      authorId &&
      authorId.toString() === user._id.toString();

    if (!isAdmin && !isAuthor) {
      req.flash('error', 'You do not have permission');
      return res.redirect('/quizzes');
    }

    res.render('quiz/edit', { quiz: data,success: req.flash('success'),
  error: req.flash('error') });

  } catch (err) {
  console.log("ERROR STATUS:", err.response?.status);
  console.log("ERROR DATA:", err.response?.data);
  console.log("ERROR MESSAGE:", err.message);
  return res.send(err.response?.data || err.message);
}
});
/* ==============================
   UPDATE (PUT + method override)
============================== */
router.put('/:id/edit', requireLogin, async (req, res) => {
  try {
    await axios.put(
      `${QUIZZES_API}/${req.params.id}`,
      req.body,
      authHeader(req)
    );
        req.flash('success', 'Quiz updated successfully!');

    res.redirect('/quizzes');
  } catch (err) {
    handleError(err, req, res, "Update failed");
  }
});

/* ==============================
   DELETE (DELETE + method override)
============================== */
router.delete('/:id', requireLogin, async (req, res) => {
  try {
    await axios.delete(
      `${QUIZZES_API}/${req.params.id}`,
      authHeader(req)
    );
        req.flash('success', 'Quiz deleted successfully!');

    res.redirect('/quizzes');
  } catch (err) {
    handleError(err, req, res, "Delete failed");
  }
});

/* ==============================
   ADD QUESTION
============================== */
router.post('/:id/question', requireLogin, async (req, res) => {
  try {

    const body = {
      ...req.body,
      quizId: req.params.id
    };

    await axios.post(
      `${QUESTIONS_API}`,
      body,
      authHeader(req)
    );

    req.flash('success', 'Question added successfully!');
    res.redirect('/quizzes');

  } catch (err) {
    req.flash('error', 'Add question failed');
    res.redirect(`/quizzes/${req.params.id}/edit`);
  }
});
///Play quiz
router.get('/:id/play', async (req, res) => {
  try {

    const quizRes = await axios.get(
      `${QUIZZES_API}/${req.params.id}`
    );

    const questionRes = await axios.get(
      `${QUESTIONS_API}/quiz/${req.params.id}`
    );

    res.render('quiz/play', {
      quiz: quizRes.data,
      questions: questionRes.data || []
    });

  } catch (err) {
  console.log("ERROR:", err.response?.data || err.message);
  res.send("Cannot load quiz");
}
});
/* ==============================
   DETAILS (PUBLIC)
============================== */
router.get('/:id', async (req, res) => {
  try {

    const quizRes = await axios.get(`${API}/${req.params.id}`);

    const questionRes = await axios.get(
      `${QUESTIONS_API}/quiz/${req.params.id}`
    );

    res.render('quiz/details', {
      quiz: quizRes.data,
      questions: questionRes.data
    });

  } catch (err) {
    handleError(err, req, res, "Cannot load details");
  }
});

//Submit quiz
router.post('/:id/submit', async (req, res) => {
  try {
    const quizId = req.params.id;
    const answers = req.body;

    const questionRes = await axios.get(
      `${QUESTIONS_API}/quiz/${quizId}`
    );

    const questions = questionRes.data;

    let score = 0;
    const userAnswers = {};

    questions.forEach(q => {
      const userAnswer = answers["q_" + q._id]; // string index từ form
      userAnswers[q._id] = userAnswer;

      if (parseInt(userAnswer) === q.correctAnswerIndex) {
        score++;
      }
    });

    res.render('quiz/result', {
      quizId,
      total: questions.length,
      score,
      userAnswers,
      questions
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error submitting quiz");
  }
});


module.exports = router;