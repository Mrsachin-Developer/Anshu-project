const User = require('../models/User');
const { success, error } = require('../utils/apiResponse');

const getUsers = async (req, res) => {
  try {
    const { role, department, search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (role) query.role = role;
    if (department) query.department = department;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
    const users = await User.find(query)
      .populate('department', 'name code')
      .select('-password')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    const total = await User.countDocuments(query);
    return success(res, { users, total });
  } catch (err) { return error(res, err.message, 500); }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('department', 'name code')
      .populate('enrolledClasses', 'name code')
      .select('-password');
    if (!user) return error(res, 'User not found', 404);
    return success(res, user);
  } catch (err) { return error(res, err.message, 500); }
};

const updateUser = async (req, res) => {
  try {
    const allowed = ['name', 'avatar', 'department', 'rollNumber', 'employeeId'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    if (req.user.role === 'admin' && req.body.role) updates.role = req.body.role;
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!user) return error(res, 'User not found', 404);
    return success(res, user, 'User updated');
  } catch (err) { return error(res, err.message, 500); }
};

const deactivateUser = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    return success(res, null, 'User deactivated');
  } catch (err) { return error(res, err.message, 500); }
};

module.exports = { getUsers, getUser, updateUser, deactivateUser };
