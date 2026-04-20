const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  applyLeave, getMyLeaves, getTeamLeaves, reviewLeave, getAllLeaves,
} = require('../controllers/leave.controller');

router.use(protect);
router.post('/', applyLeave);
router.get('/my', getMyLeaves);
router.get('/team', authorize('admin', 'manager'), getTeamLeaves);
router.get('/all', authorize('admin'), getAllLeaves);
router.put('/:id/review', authorize('admin', 'manager'), reviewLeave);

module.exports = router;
