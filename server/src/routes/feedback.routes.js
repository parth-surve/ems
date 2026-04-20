const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { submitFeedback, getTaskFeedback, getUserFeedback } = require('../controllers/feedback.controller');

router.use(protect);
router.post('/', submitFeedback);
router.get('/task/:taskId', getTaskFeedback);
router.get('/user/:userId', getUserFeedback);

module.exports = router;
