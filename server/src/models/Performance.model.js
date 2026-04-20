const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  taskScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  natureScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  attendanceScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  finalScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  tasksCompleted: {
    type: Number,
    default: 0,
  },
  tasksAssigned: {
    type: Number,
    default: 0,
  },
  tasksOnTime: {
    type: Number,
    default: 0,
  },
  totalDaysPresent: {
    type: Number,
    default: 0,
  },
  totalWorkingDays: {
    type: Number,
    default: 0,
  },
  rank: {
    type: Number,
    default: 0,
  },
  incrementEligible: {
    type: Boolean,
    default: false,
  },
  incrementSuggestion: {
    type: Number,
    default: 0,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Performance', performanceSchema);
