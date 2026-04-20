const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getLeaderboard, getMyPerformance, getUserPerformance,
  getTeamAnalytics, getIncrementSuggestions,
} = require('../controllers/performance.controller');

router.use(protect);
router.get('/leaderboard', getLeaderboard);
router.get('/my', getMyPerformance);
router.get('/team-analytics', authorize('admin', 'manager'), getTeamAnalytics);
router.get('/increments', authorize('admin', 'manager'), getIncrementSuggestions);
router.get('/user/:id', getUserPerformance);

module.exports = router;
