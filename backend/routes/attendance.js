const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/attendanceController');

router.use(protect);
router.post('/mark', authorize('admin', 'faculty'), ctrl.markAttendance);
router.get('/analytics', authorize('admin', 'faculty'), ctrl.getAnalytics);
router.get('/class/:classId', ctrl.getClassAttendance);
router.get('/student/:studentId/percentage', ctrl.getStudentAttendancePercentage);

module.exports = router;
