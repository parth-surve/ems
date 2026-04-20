const Extension = require('../models/Extension.model');
const Task = require('../models/Task.model');

// @POST /api/extensions
exports.requestExtension = async (req, res) => {
  try {
    const { taskId, newDueDate, reason } = req.body;
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    const ext = await Extension.create({
      taskId,
      requestedBy: req.user._id,
      currentDueDate: task.dueDate,
      newDueDate,
      reason,
    });

    res.status(201).json({ success: true, data: ext });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/extensions/team — Manager/Admin
exports.getTeamExtensions = async (req, res) => {
  try {
    const { status } = req.query;
    const User = require('../models/User.model');

    let empIds;
    if (req.user.role === 'manager') {
      const emps = await User.find({ managerId: req.user._id }).select('_id');
      empIds = emps.map(e => e._id);
    } else {
      const emps = await User.find({ role: 'employee' }).select('_id');
      empIds = emps.map(e => e._id);
    }

    const query = { requestedBy: { $in: empIds } };
    if (status) query.status = status;

    const extensions = await Extension.find(query)
      .populate('taskId', 'title dueDate')
      .populate('requestedBy', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: extensions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/extensions/:id/review
exports.reviewExtension = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const ext = await Extension.findById(req.params.id);
    if (!ext) return res.status(404).json({ success: false, message: 'Extension request not found.' });

    ext.status = status;
    ext.reviewedBy = req.user._id;
    ext.reviewedAt = new Date();
    await ext.save();

    if (status === 'approved') {
      await Task.findByIdAndUpdate(ext.taskId, { dueDate: ext.newDueDate });
    }

    res.json({ success: true, data: ext });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/extensions/my
exports.getMyExtensions = async (req, res) => {
  try {
    const exts = await Extension.find({ requestedBy: req.user._id })
      .populate('taskId', 'title dueDate')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: exts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
