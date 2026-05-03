const Schedule = require("../models/Schedule");
const User = require("../models/User");
const { success, error } = require("../utils/apiResponse");

const createSchedule = async (req, res) => {
  try {
    const { faculty, dayOfWeek, startTime, endTime, class: classId } = req.body;

    // Validate required fields
    if (!classId) return error(res, "Class is required", 400);
    if (!faculty) return error(res, "Faculty is required", 400);
    if (!dayOfWeek) return error(res, "Day of week is required", 400);
    if (!startTime) return error(res, "Start time is required", 400);
    if (!endTime) return error(res, "End time is required", 400);

    // Conflict check
    const conflict = await Schedule.findOne({
      faculty,
      dayOfWeek,
      isActive: true,
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    });
    if (conflict)
      return error(
        res,
        "Schedule conflict: Faculty has another class at this time",
        409,
      );

    const scheduleData = {
      class: classId,
      faculty,
      dayOfWeek,
      startTime,
      endTime,
      room: req.body.room,
      semester: req.body.semester,
      academicYear: req.body.academicYear,
    };

    const schedule = await Schedule.create(scheduleData);
    const populated = await Schedule.findById(schedule._id)
      .populate("class", "name code")
      .populate("faculty", "name email");

    return success(res, populated, "Schedule created", 201);
  } catch (err) {
    console.error("Schedule creation error:", err);
    return error(res, err.message, 500);
  }
};

const getSchedules = async (req, res) => {
  try {
    const { classId, facultyId, dayOfWeek } = req.query;
    const query = { isActive: true };
    if (classId) query.class = classId;
    if (dayOfWeek) query.dayOfWeek = dayOfWeek;
    if (req.user.role === "faculty") query.faculty = req.user._id;
    else if (facultyId) query.faculty = facultyId;
    if (req.user.role === "student") {
      query.class = { $in: req.user.enrolledClasses };
    }

    const schedules = await Schedule.find(query)
      .populate("class", "name code")
      .populate("faculty", "name email")
      .sort({ dayOfWeek: 1, startTime: 1 });
    return success(res, schedules);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const updateSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    })
      .populate("class", "name code")
      .populate("faculty", "name email");
    if (!schedule) return error(res, "Schedule not found", 404);
    return success(res, schedule, "Schedule updated");
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const deleteSchedule = async (req, res) => {
  try {
    await Schedule.findByIdAndUpdate(req.params.id, { isActive: false });
    return success(res, null, "Schedule deleted");
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  createSchedule,
  getSchedules,
  updateSchedule,
  deleteSchedule,
};
