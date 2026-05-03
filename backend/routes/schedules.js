const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { createSchedule, getSchedules, updateSchedule, deleteSchedule } = require('../controllers/scheduleController');

router.use(protect);
router.get('/', getSchedules);
router.post('/', authorize('admin', 'faculty'), createSchedule);
router.put('/:id', authorize('admin', 'faculty'), updateSchedule);
router.delete('/:id', authorize('admin', 'faculty'), deleteSchedule);

module.exports = router;
