const Attendance = require('../models/Attendance.model');
const Performance = require('../models/Performance.model');

const getTodayDate = () => new Date().toISOString().split('T')[0];

const updateAttendanceScore = async (userId) => {
  const records = await Attendance.find({ userId });
  const total = records.length;
  const present = records.filter(r => ['present', 'late'].includes(r.status)).length;
  const onTime = records.filter(r => r.status === 'present').length;

  const attendanceRate = total > 0 ? (present / total) * 70 : 0;
  const punctualityRate = present > 0 ? (onTime / present) * 30 : 0;
  const attendanceScore = Math.min(100, Math.round(attendanceRate + punctualityRate));

  const perf = await Performance.findOneAndUpdate(
    { userId },
    { attendanceScore, totalDaysPresent: present, totalWorkingDays: total },
    { upsert: true, new: true }
  );

  perf.finalScore = Math.round((perf.taskScore * 0.5) + (perf.natureScore * 0.3) + (perf.attendanceScore * 0.2));
  perf.incrementEligible = perf.finalScore >= 75;
  perf.incrementSuggestion = perf.finalScore >= 90 ? 20 : perf.finalScore >= 80 ? 15 : perf.finalScore >= 75 ? 10 : 0;
  await perf.save();
};

// @POST /api/attendance/checkin
exports.checkIn = async (req, res) => {
  try {
    const today = getTodayDate();
    const existing = await Attendance.findOne({ userId: req.user._id, date: today });
    if (existing && existing.checkInTime) {
      return res.status(400).json({ success: false, message: 'Already checked in today.' });
    }

    const checkInTime = new Date();
    const hour = checkInTime.getHours();
    // Late if after 9:30 AM
    const status = hour >= 9 && (hour > 9 || checkInTime.getMinutes() > 30) ? 'late' : 'present';

    const attendance = await Attendance.findOneAndUpdate(
      { userId: req.user._id, date: today },
      { checkInTime, status },
      { new: true, upsert: true }
    );

    res.json({ success: true, message: 'Checked in successfully.', data: attendance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/attendance/checkout
exports.checkOut = async (req, res) => {
  try {
    const today = getTodayDate();
    const attendance = await Attendance.findOne({ userId: req.user._id, date: today });

    if (!attendance || !attendance.checkInTime) {
      return res.status(400).json({ success: false, message: 'No check-in record found for today.' });
    }
    if (attendance.checkOutTime) {
      return res.status(400).json({ success: false, message: 'Already checked out today.' });
    }

    const checkOutTime = new Date();
    const workHours = (checkOutTime - attendance.checkInTime) / (1000 * 60 * 60);
    attendance.checkOutTime = checkOutTime;
    attendance.workHours = parseFloat(workHours.toFixed(2));
    await attendance.save();

    await updateAttendanceScore(req.user._id);

    res.json({ success: true, message: 'Checked out successfully.', data: attendance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/attendance/today
exports.getTodayAttendance = async (req, res) => {
  try {
    const today = getTodayDate();
    const attendance = await Attendance.findOne({ userId: req.user._id, date: today });
    res.json({ success: true, data: attendance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/attendance/my
exports.getMyAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;
    let query = { userId: req.user._id };
    if (month && year) {
      const start = new Date(year, month - 1, 1).toISOString().split('T')[0];
      const end = new Date(year, month, 0).toISOString().split('T')[0];
      query.date = { $gte: start, $lte: end };
    }
    const records = await Attendance.find(query).sort({ date: -1 });
    res.json({ success: true, count: records.length, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/attendance/team — Manager view team attendance
exports.getTeamAttendance = async (req, res) => {
  try {
    const User = require('../models/User.model');
    const { date } = req.query;

    let userQuery = {};
    if (req.user.role === 'manager') {
      userQuery = { managerId: req.user._id };
    }

    const employees = await User.find(userQuery).select('_id name email');
    const targetDate = date || getTodayDate();

    const records = await Attendance.find({
      userId: { $in: employees.map(e => e._id) },
      date: targetDate,
    }).populate('userId', 'name email');

    const empMap = {};
    employees.forEach(e => { empMap[e._id.toString()] = e; });
    const recMap = {};
    records.forEach(r => { recMap[r.userId._id.toString()] = r; });

    const result = employees.map(e => ({
      employee: e,
      attendance: recMap[e._id.toString()] || { status: 'absent', date: targetDate },
    }));

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/attendance/user/:id — Manager/Admin view specific user
exports.getUserAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;
    let query = { userId: req.params.id };
    if (month && year) {
      const start = new Date(year, month - 1, 1).toISOString().split('T')[0];
      const end = new Date(year, month, 0).toISOString().split('T')[0];
      query.date = { $gte: start, $lte: end };
    }
    const records = await Attendance.find(query).sort({ date: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
