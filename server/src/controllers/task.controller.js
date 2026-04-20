const Task = require('../models/Task.model');
const Performance = require('../models/Performance.model');
const User = require('../models/User.model');

const recalcPerformance = async (userId) => {
  const tasks = await Task.find({ assignedTo: userId });
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const onTime = tasks.filter(t => t.status === 'completed' && t.completedAt && t.completedAt <= t.dueDate).length;

  let taskScore = 0;
  if (total > 0) {
    const completionRate = (completed / total) * 40;
    const onTimeRate = completed > 0 ? (onTime / completed) * 40 : 0;
    const priorityBonus = tasks.reduce((acc, t) => {
      if (t.status === 'completed') {
        return acc + (t.priority === 'high' ? 3 : t.priority === 'medium' ? 2 : 1);
      }
      return acc;
    }, 0) / (completed || 1);
    taskScore = Math.min(100, completionRate + onTimeRate + priorityBonus * 2);
  }

  await Performance.findOneAndUpdate(
    { userId },
    { taskScore: Math.round(taskScore), tasksAssigned: total, tasksCompleted: completed, tasksOnTime: onTime, lastUpdated: new Date() },
    { upsert: true }
  );

  // Recompute final score
  const perf = await Performance.findOne({ userId });
  if (perf) {
    perf.finalScore = Math.round((perf.taskScore * 0.5) + (perf.natureScore * 0.3) + (perf.attendanceScore * 0.2));
    perf.incrementEligible = perf.finalScore >= 75;
    perf.incrementSuggestion = perf.finalScore >= 90 ? 20 : perf.finalScore >= 80 ? 15 : perf.finalScore >= 75 ? 10 : 0;
    await perf.save();
  }
};

// @GET /api/tasks
exports.getAllTasks = async (req, res) => {
  try {
    let query = {};
    const { status, priority, assignedTo } = req.query;

    if (req.user.role === 'employee') {
      query.assignedTo = req.user._id;
    } else if (req.user.role === 'manager') {
      query.assignedBy = req.user._id;
      if (assignedTo) query.assignedTo = assignedTo;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const tasks = await Task.find(query)
      .populate('assignedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/tasks/:id
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('comments.userId', 'name');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate, isTeamTask } = req.body;

    const task = await Task.create({
      title,
      description,
      assignedBy: req.user._id,
      assignedTo: Array.isArray(assignedTo) ? assignedTo : [assignedTo],
      priority,
      dueDate,
      isTeamTask: isTeamTask || (Array.isArray(assignedTo) && assignedTo.length > 1),
    });

    // Update performance records
    const assignees = Array.isArray(assignedTo) ? assignedTo : [assignedTo];
    for (const uid of assignees) {
      await recalcPerformance(uid);
    }

    const populated = await task.populate(['assignedBy', 'assignedTo']);
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    const { title, description, priority, dueDate, status, progressPercentage } = req.body;

    const wasCompleted = task.status === 'completed';
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = dueDate;
    if (status) task.status = status;
    if (progressPercentage !== undefined) task.progressPercentage = progressPercentage;

    // Auto-complete on 100%
    if (progressPercentage === 100 && task.status !== 'completed') {
      task.status = 'completed';
      task.completedAt = new Date();
    }

    if (status === 'completed' && !wasCompleted) {
      task.completedAt = new Date();
      task.progressPercentage = 100;
    }

    await task.save();

    for (const uid of task.assignedTo) {
      await recalcPerformance(uid.toString());
    }

    const updated = await Task.findById(task._id)
      .populate('assignedBy', 'name email')
      .populate('assignedTo', 'name email');

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/tasks/:id/comment
exports.addComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    task.comments.push({ userId: req.user._id, text: req.body.text });
    await task.save();

    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/tasks/stats/overview - for dashboard
exports.getTaskStats = async (req, res) => {
  try {
    let matchQuery = {};
    if (req.user.role === 'employee') {
      matchQuery = { assignedTo: req.user._id };
    } else if (req.user.role === 'manager') {
      matchQuery = { assignedBy: req.user._id };
    }

    const stats = await Task.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const result = { pending: 0, in_progress: 0, completed: 0, overdue: 0, total: 0 };
    stats.forEach(s => { result[s._id] = s.count; result.total += s.count; });

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
