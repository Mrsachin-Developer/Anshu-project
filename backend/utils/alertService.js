const mongoose = require('mongoose');
const logger = require('./logger');

const THRESHOLD = parseInt(process.env.ATTENDANCE_THRESHOLD) || 75;

const sendAttendanceAlerts = async () => {
  try {
    const Attendance = require('../models/Attendance');
    const User = require('../models/User');

    const stats = await Attendance.aggregate([
      {
        $group: {
          _id: { student: '$student', class: '$class' },
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } }
        }
      },
      {
        $project: {
          percentage: { $multiply: [{ $divide: ['$present', '$total'] }, 100] }
        }
      },
      { $match: { percentage: { $lt: THRESHOLD } } }
    ]);

    for (const stat of stats) {
      const student = await User.findById(stat._id.student).select('name email');
      if (student) {
        logger.warn(`ALERT: ${student.name} (${student.email}) attendance ${stat.percentage.toFixed(1)}% < ${THRESHOLD}%`);
        // TODO: Hook in nodemailer here to email the student
      }
    }

    logger.info(`Alert check complete. ${stats.length} student(s) below ${THRESHOLD}% threshold.`);
  } catch (err) {
    logger.error(`Alert service error: ${err.message}`);
  }
};

module.exports = { sendAttendanceAlerts };
