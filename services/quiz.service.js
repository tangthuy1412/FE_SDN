const axios = require('axios');
const https = require('https');

const api = axios.create({
  baseURL: process.env.API_BASE_URL,
  httpsAgent: new https.Agent({
    rejectUnauthorized: false // cho HTTPS self-signed
  })
});

exports.getAllQuizzes = () => api.get('/quizzes');
exports.getQuizById = (id) => api.get(`/quizzes/${id}`);
exports.createQuiz = (data) => api.post('/quizzes', data);
exports.updateQuiz = (id, data) =>api.put(`/quizzes/${id}`, data);
exports.deleteQuiz = (id) => api.delete(`/quizzes/${id}`);
exports.getQuizQuestions = (quizId) => api.get(`/quizzes/${quizId}/questions`);