const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firebaseUid:     { type: String, unique: true, sparse: true },
  name:            { type: String, required: true, trim: true, maxlength: 100 },
  email:           { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:        { type: String, minlength: 6, select: false },
  role:            { type: String, enum: ['admin', 'faculty', 'student'], default: 'student', required: true },
  department:      { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  enrolledClasses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
  rollNumber:      { type: String, sparse: true },
  employeeId:      { type: String, sparse: true },
  avatar:          { type: String },
  isActive:        { type: Boolean, default: true },
  lastLogin:       { type: Date }
}, { timestamps: true });

userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ department: 1 });
userSchema.index({ firebaseUid: 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
