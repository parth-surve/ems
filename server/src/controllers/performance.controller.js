const Performance = require('../models/Performance.model');
const User = require('../models/User.model');
const Task = require('../models/Task.model');
const Attendance = require('../models/Attendance.model');
const Feedback = require('../models/Feedback.model');

// @GET /api/performance/leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    let employeeIds;
    if (req.user.role === 'manager') {
      const employees = await User.find({ managerId: req.user._id, role: 'employee' }).select('_id');
      employeeIds = employees.map(e => e._id);
    } else {
      const employees = await User.find({ role: 'employee' }).select('_id');
      employeeIds = employees.map(e => e._id);
    }

    const performances = await Performance.find({ userId: { $in: employeeIds } })
      .populate('userId', 'name email avatar')
      .sort({ finalScore: -1 });

    const ranked = performances.map((p, idx) => ({ ...p.toObject(), rank: idx + 1 }));
    res.json({ success: true, data: ranked });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/performance/my
exports.getMyPerformance = async (req, res) => {
  try {
    const perf = await Performance.findOne({ userId: req.user._id }).populate('userId', 'name email');
    res.json({ success: true, data: perf });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/performance/user/:id
exports.getUserPerformance = async (req, res) => {
  try {
    const perf = await Performance.findOne({ userId: req.params.id }).populate('userId', 'name email');
    if (!perf) return res.status(404).json({ success: false, message: 'Performance record not found.' });
    res.json({ success: true, data: perf });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/performance/team-analytics — Manager/Admin
exports.getTeamAnalytics = async (req, res) => {
  try {
    let employeeQuery = req.user.role === 'manager' ? { managerId: req.user._id, role: 'employee' } : { role: 'employee' };
    const employees = await User.find(employeeQuery).select('_id name email');
    const ids = employees.map(e => e._id);

    const performances = await Performance.find({ userId: { $in: ids } }).populate('userId', 'name email');

    const avgTaskScore = performances.reduce((s, p) => s + p.taskScore, 0) / (performances.length || 1);
    const avgNatureScore = performances.reduce((s, p) => s + p.natureScore, 0) / (performances.length || 1);
    const avgAttendanceScore = performances.reduce((s, p) => s + p.attendanceScore, 0) / (performances.length || 1);
    const avgFinalScore = performances.reduce((s, p) => s + p.finalScore, 0) / (performances.length || 1);

    const incrementEligibleCount = performances.filter(p => p.incrementEligible).length;
    const bestEmployee = performances.sort((a, b) => b.finalScore - a.finalScore)[0];

    // Task distribution chart data
    const taskStats = await Task.aggregate([
      { $match: { assignedTo: { $in: ids } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        teamSize: employees.length,
        avgTaskScore: Math.round(avgTaskScore),
        avgNatureScore: Math.round(avgNatureScore),
        avgAttendanceScore: Math.round(avgAttendanceScore),
        avgFinalScore: Math.round(avgFinalScore),
        incrementEligibleCount,
        bestEmployee: bestEmployee ? { user: bestEmployee.userId, score: bestEmployee.finalScore } : null,
        taskDistribution: taskStats,
        performances,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/performance/increment-suggestions
exports.getIncrementSuggestions = async (req, res) => {
  try {
    let query = req.user.role === 'manager' ? {} : {};
    const employeeIds = await (async () => {
      if (req.user.role === 'manager') {
        const emp = await User.find({ managerId: req.user._id, role: 'employee' }).select('_id');
        return emp.map(e => e._id);
      }
      const emp = await User.find({ role: 'employee' }).select('_id');
      return emp.map(e => e._id);
    })();

    const eligible = await Performance.find({ userId: { $in: employeeIds }, incrementEligible: true })
      .populate('userId', 'name email')
      .sort({ finalScore: -1 });

    const EmployeeProfile = require('../models/EmployeeProfile.model');
    const result = await Promise.all(eligible.map(async (p) => {
      const profile = await EmployeeProfile.findOne({ userId: p.userId._id });
      return {
        user: p.userId,
        finalScore: p.finalScore,
        incrementPercentage: p.incrementSuggestion,
        currentSalary: profile?.salary || 0,
        suggestedSalary: Math.round((profile?.salary || 0) * (1 + p.incrementSuggestion / 100)),
      };
    }));

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
