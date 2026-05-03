const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  class:        { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  faculty:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dayOfWeek:    { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], required: true },
  startTime:    { type: String, required: true },
  endTime:      { type: String, required: true },
  room:         { type: String, trim: true },
  semester:     { type: String },
  academicYear: { type: String },
  isActive:     { type: Boolean, default: true }
}, { timestamps: true });

scheduleSchema.index({ class: 1 });
scheduleSchema.index({ faculty: 1 });
scheduleSchema.index({ dayOfWeek: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);
