const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Class = require('../models/Class');
const { success, error } = require('../utils/apiResponse');
const logger = require('../utils/logger');

// POST /api/attendance/mark
const markAttendance = async (req, res) => {
  try {
    const { classId, scheduleId, date, attendanceData } = req.body;
    const cls = await Class.findById(classId);
    if (!cls) return error(res, 'Class not found', 404);
    if (req.user.role === 'faculty' && cls.faculty.toString() !== req.user._id.toString()) {
      return error(res, 'Not authorized to mark attendance for this class', 403);
    }

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    const operations = attendanceData.map(({ student, status, remarks }) => ({
      updateOne: {
        filter: { class: classId, student, date: attendanceDate },
        update: { $set: { status, remarks, markedBy: req.user._id, schedule: scheduleId } },
        upsert: true
      }
    }));

    const result = await Attendance.bulkWrite(operations);
    return success(res, result, 'Attendance marked successfully');
  } catch (err) {
    logger.error(`Mark attendance error: ${err.message}`);
    return error(res, err.message, 500);
  }
};

// GET /api/attendance/class/:classId
const getClassAttendance = async (req, res) => {
  try {
    const { classId } = req.params;
    const { date, page = 1, limit = 50 } = req.query;
    const query = { class: classId };
    if (date) {
      const d = new Date(date); d.setHours(0, 0, 0, 0);
      const dEnd = new Date(d); dEnd.setHours(23, 59, 59, 999);
      query.date = { $gte: d, $lte: dEnd };
    }
    const records = await Attendance.find(query)
      .populate('student', 'name rollNumber email')
      .populate('markedBy', 'name')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await Attendance.countDocuments(query);
    return success(res, { records, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { return error(res, err.message, 500); }
};

// GET /api/attendance/student/:studentId/percentage
const getStudentAttendancePercentage = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { classId } = req.query;
    if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
      return error(res, 'Not authorized', 403);
    }
    const matchStage = { student: new mongoose.Types.ObjectId(studentId) };
    if (classId) matchStage.class = new mongoose.Types.ObjectId(classId);

    const stats = await Attendance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$class',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } }
        }
      },
      {
        $project: {
          total: 1, present: 1,
          percentage: { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1] }
        }
      },
      { $lookup: { from: 'classes', localField: '_id', foreignField: '_id', as: 'classInfo' } },
      { $unwind: '$classInfo' }
    ]);

    const threshold = parseInt(process.env.ATTENDANCE_THRESHOLD) || 75;
    const result = stats.map(s => ({ ...s, belowThreshold: s.percentage < threshold }));
    return success(res, result);
  } catch (err) {
    logger.error(err.message);
    return error(res, err.message, 500);
  }
};

// GET /api/attendance/analytics
const getAnalytics = async (req, res) => {
  try {
    const { classId, startDate, endDate } = req.query;
    const match = {};
    if (classId) match.class = new mongoose.Types.ObjectId(classId);
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }
    const trend = await Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    return success(res, trend);
  } catch (err) { return error(res, err.message, 500); }
};

module.exports = { markAttendance, getClassAttendance, getStudentAttendancePercentage, getAnalytics };
