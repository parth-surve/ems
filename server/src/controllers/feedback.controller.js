const Feedback = require('../models/Feedback.model');
const Task = require('../models/Task.model');
const Performance = require('../models/Performance.model');

const updateNatureScore = async (userId) => {
  const feedbacks = await Feedback.find({ givenTo: userId });
  if (feedbacks.length === 0) return;
  const avg = feedbacks.reduce((sum, f) => sum + f.averageRating, 0) / feedbacks.length;
  const natureScore = Math.round((avg / 5) * 100);

  const perf = await Performance.findOneAndUpdate(
    { userId },
    { natureScore },
    { upsert: true, new: true }
  );
  perf.finalScore = Math.round((perf.taskScore * 0.5) + (perf.natureScore * 0.3) + (perf.attendanceScore * 0.2));
  perf.incrementEligible = perf.finalScore >= 75;
  perf.incrementSuggestion = perf.finalScore >= 90 ? 20 : perf.finalScore >= 80 ? 15 : perf.finalScore >= 75 ? 10 : 0;
  await perf.save();
};

// @POST /api/feedback
exports.submitFeedback = async (req, res) => {
  try {
    const { taskId, givenTo, ratings, comment } = req.body;

    // Check task exists and is team task
    const task = await Task.findById(taskId);
    if (!task || !task.isTeamTask) {
      return res.status(400).json({ success: false, message: 'Feedback only allowed for team tasks.' });
    }

    // Check user is part of the task
    const isAssigned = task.assignedTo.some(id => id.toString() === req.user._id.toString());
    if (!isAssigned && req.user.role === 'employee') {
      return res.status(403).json({ success: false, message: 'You are not part of this team task.' });
    }

    // Prevent duplicate feedback
    const exists = await Feedback.findOne({ taskId, givenBy: req.user._id, givenTo });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Feedback already submitted for this member.' });
    }

    const feedback = await Feedback.create({
      taskId,
      givenBy: req.user._id,
      givenTo,
      ratings,
      comment,
    });

    // Track who submitted feedback on the task
    await Task.findByIdAndUpdate(taskId, { $addToSet: { feedbackSubmitted: req.user._id } });

    await updateNatureScore(givenTo);

    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/feedback/task/:taskId — Get all feedback for a task
exports.getTaskFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ taskId: req.params.taskId })
      .populate('givenBy', 'name')
      .populate('givenTo', 'name');
    res.json({ success: true, data: feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/feedback/user/:userId — Get all feedback for a user
exports.getUserFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ givenTo: req.params.userId })
      .populate('givenBy', 'name')
      .populate('taskId', 'title');
    const avgRating = feedbacks.length
      ? feedbacks.reduce((s, f) => s + f.averageRating, 0) / feedbacks.length
      : 0;
    res.json({ success: true, data: feedbacks, averageRating: parseFloat(avgRating.toFixed(2)) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
