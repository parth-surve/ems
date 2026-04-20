const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  checkIn, checkOut, getTodayAttendance, getMyAttendance,
  getTeamAttendance, getUserAttendance,
} = require('../controllers/attendance.controller');

router.use(protect);
router.post('/checkin', checkIn);
router.post('/checkout', checkOut);
router.get('/today', getTodayAttendance);
router.get('/my', getMyAttendance);
router.get('/team', authorize('admin', 'manager'), getTeamAttendance);
router.get('/user/:id', authorize('admin', 'manager'), getUserAttendance);

module.exports = router;
