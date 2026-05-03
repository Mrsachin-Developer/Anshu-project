const Class = require('../models/Class');
const User = require('../models/User');
const { success, error } = require('../utils/apiResponse');

const createClass = async (req, res) => {
  try {
    const cls = await Class.create(req.body);
    return success(res, cls, 'Class created', 201);
  } catch (err) { return error(res, err.message, 500); }
};

const getAllClasses = async (req, res) => {
  try {
    const { department, faculty, search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (department) query.department = department;
    if (faculty) query.faculty = faculty;
    if (search) query.name = { $regex: search, $options: 'i' };
    if (req.user.role === 'faculty') query.faculty = req.user._id;
    if (req.user.role === 'student') query._id = { $in: req.user.enrolledClasses };

    const classes = await Class.find(query)
      .populate('department', 'name code')
      .populate('faculty', 'name email')
      .populate('students', 'name rollNumber')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await Class.countDocuments(query);
    return success(res, { classes, total });
  } catch (err) { return error(res, err.message, 500); }
};

const getClass = async (req, res) => {
  try {
    const cls = await Class.findById(req.params.id)
      .populate('department', 'name code')
      .populate('faculty', 'name email')
      .populate('students', 'name rollNumber email');
    if (!cls) return error(res, 'Class not found', 404);
    return success(res, cls);
  } catch (err) { return error(res, err.message, 500); }
};

const updateClass = async (req, res) => {
  try {
    const cls = await Class.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!cls) return error(res, 'Class not found', 404);
    return success(res, cls, 'Class updated');
  } catch (err) { return error(res, err.message, 500); }
};

const deleteClass = async (req, res) => {
  try {
    await Class.findByIdAndUpdate(req.params.id, { isActive: false });
    return success(res, null, 'Class deactivated');
  } catch (err) { return error(res, err.message, 500); }
};

const enrollStudent = async (req, res) => {
  try {
    const { studentId } = req.body;
    const cls = await Class.findByIdAndUpdate(req.params.id, { $addToSet: { students: studentId } }, { new: true });
    await User.findByIdAndUpdate(studentId, { $addToSet: { enrolledClasses: cls._id } });
    return success(res, cls, 'Student enrolled');
  } catch (err) { return error(res, err.message, 500); }
};

const unenrollStudent = async (req, res) => {
  try {
    const { studentId } = req.body;
    const cls = await Class.findByIdAndUpdate(req.params.id, { $pull: { students: studentId } }, { new: true });
    await User.findByIdAndUpdate(studentId, { $pull: { enrolledClasses: cls._id } });
    return success(res, cls, 'Student unenrolled');
  } catch (err) { return error(res, err.message, 500); }
};

module.exports = { createClass, getAllClasses, getClass, updateClass, deleteClass, enrollStudent, unenrollStudent };
