const Leave = require('../models/Leave.model');
const User = require('../models/User.model');
const Attendance = require('../models/Attendance.model');

// @POST /api/leaves
exports.applyLeave = async (req, res) => {
  try {
    const { leaveType, reason, startDate, endDate } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    const leave = await Leave.create({
      userId: req.user._id,
      leaveType,
      reason,
      startDate: start,
      endDate: end,
      totalDays,
    });

    res.status(201).json({ success: true, data: leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/leaves/my
exports.getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ userId: req.user._id })
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: leaves });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/leaves/team — Manager/Admin
exports.getTeamLeaves = async (req, res) => {
  try {
    const { status } = req.query;
    let employeeIds;

    if (req.user.role === 'manager') {
      const employees = await User.find({ managerId: req.user._id }).select('_id');
      employeeIds = employees.map(e => e._id);
    } else {
      const employees = await User.find({ role: 'employee' }).select('_id');
      employeeIds = employees.map(e => e._id);
    }

    const query = { userId: { $in: employeeIds } };
    if (status) query.status = status;

    const leaves = await Leave.find(query)
      .populate('userId', 'name email')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: leaves });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/leaves/:id/review — Manager/Admin approve or reject
exports.reviewLeave = async (req, res) => {
  try {
    const { status, managerComment } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const leave = await Leave.findById(req.params.id).populate('userId');
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found.' });

    leave.status = status;
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    leave.managerComment = managerComment || '';
    await leave.save();

    // Mark attendance as on_leave
    if (status === 'approved') {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        await Attendance.findOneAndUpdate(
          { userId: leave.userId._id, date: dateStr },
          { status: 'on_leave' },
          { upsert: true }
        );
      }
    }

    res.json({ success: true, data: leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/leaves/all — Admin
exports.getAllLeaves = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const leaves = await Leave.find(query)
      .populate('userId', 'name email')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: leaves });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
