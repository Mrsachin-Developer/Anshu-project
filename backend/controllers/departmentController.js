const Department = require('../models/Department');
const { success, error } = require('../utils/apiResponse');

const createDepartment = async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    return success(res, dept, 'Department created', 201);
  } catch (err) {
    return error(res, err.code === 11000 ? 'Department already exists' : err.message, 400);
  }
};

const getDepartments = async (req, res) => {
  try {
    const depts = await Department.find({ isActive: true }).populate('head', 'name email');
    return success(res, depts);
  } catch (err) { return error(res, err.message, 500); }
};

const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!dept) return error(res, 'Department not found', 404);
    return success(res, dept, 'Department updated');
  } catch (err) { return error(res, err.message, 500); }
};

const deleteDepartment = async (req, res) => {
  try {
    await Department.findByIdAndUpdate(req.params.id, { isActive: false });
    return success(res, null, 'Department deactivated');
  } catch (err) { return error(res, err.message, 500); }
};

module.exports = { createDepartment, getDepartments, updateDepartment, deleteDepartment };
