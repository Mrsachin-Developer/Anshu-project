const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const ctrl = require("../controllers/classController");

router.use(protect);
router.get("/", ctrl.getAllClasses);
router.post("/", authorize("admin"), ctrl.createClass);
router.get("/:id", ctrl.getClass);
router.put("/:id", authorize("admin"), ctrl.updateClass);
router.delete("/:id", authorize("admin"), ctrl.deleteClass);
router.post("/:id/enroll", authorize("admin"), ctrl.enrollStudent);
router.post("/:id/unenroll", authorize("admin"), ctrl.unenrollStudent);

// Temporary endpoint for testing - auto-enroll current student in all classes
router.post("/auto-enroll-me", authorize("student"), async (req, res) => {
  try {
    const Class = require("../models/Class");
    const User = require("../models/User");
    const { success } = require("../utils/apiResponse");

    // Get all active classes
    const classes = await Class.find({ isActive: true });

    // Enroll student in all classes
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { enrolledClasses: { $each: classes.map((c) => c._id) } },
    });

    // Also add student to each class's students array
    for (const cls of classes) {
      await Class.findByIdAndUpdate(cls._id, {
        $addToSet: { students: req.user._id },
      });
    }

    return success(res, null, `Enrolled in ${classes.length} classes`);
  } catch (err) {
    const { error } = require("../utils/apiResponse");
    return error(res, err.message, 500);
  }
});

module.exports = router;
