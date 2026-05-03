const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  class:    { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  schedule: { type: mongoose.Schema.Types.ObjectId, ref: 'Schedule' },
  student:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:     { type: Date, required: true },
  status:   { type: String, enum: ['present', 'absent', 'late', 'excused'], default: 'absent' },
  remarks:  { type: String, maxlength: 200 }
}, { timestamps: true });

// CRITICAL: Prevents duplicate attendance entries for same student/class/date
attendanceSchema.index({ class: 1, student: 1, date: 1 }, { unique: true });
attendanceSchema.index({ student: 1, date: 1 });
attendanceSchema.index({ class: 1, date: 1 });
attendanceSchema.index({ markedBy: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
