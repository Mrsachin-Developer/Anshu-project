const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  code:        { type: String, required: true, unique: true, uppercase: true, trim: true },
  department:  { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  faculty:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  students:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  semester:    { type: Number, min: 1, max: 10 },
  credits:     { type: Number, default: 3 },
  description: { type: String },
  isActive:    { type: Boolean, default: true }
}, { timestamps: true });

classSchema.index({ department: 1 });
classSchema.index({ faculty: 1 });
classSchema.index({ code: 1 });

module.exports = mongoose.model('Class', classSchema);
