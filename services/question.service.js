const axios = require('axios');
const https = require('https');

const api = axios.create({
  baseURL: process.env.API_BASE_URL,
  httpsAgent: new https.Agent({ rejectUnauthorized: false })
});

// lấy tất cả question (nếu cần)
exports.getAllQuestions = () => api.get('/questions');

// lấy 1 question theo id
exports.getQuestionById = (id) => api.get(`/questions/${id}`);

// ✅ tạo 1 question cho quiz
exports.createQuestionForQuiz = (quizId, data) =>
  api.post(`/quizzes/${quizId}/question`, data);

// (optional)
exports.updateQuestion = (id, data) =>
  api.put(`/questions/${id}`, data);

exports.deleteQuestion = (id) =>
  api.delete(`/questions/${id}`);
