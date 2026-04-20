const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true,
  },
  givenBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  givenTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ratings: {
    teamwork: { type: Number, min: 1, max: 5, default: 3 },
    communication: { type: Number, min: 1, max: 5, default: 3 },
    supportiveness: { type: Number, min: 1, max: 5, default: 3 },
    punctuality: { type: Number, min: 1, max: 5, default: 3 },
    quality: { type: Number, min: 1, max: 5, default: 3 },
  },
  averageRating: {
    type: Number,
    default: 0,
  },
  comment: {
    type: String,
    default: '',
  },
}, { timestamps: true });

// Calculate average before save
feedbackSchema.pre('save', function (next) {
  const r = this.ratings;
  this.averageRating = (r.teamwork + r.communication + r.supportiveness + r.punctuality + r.quality) / 5;
  next();
});

module.exports = mongoose.model('Feedback', feedbackSchema);
