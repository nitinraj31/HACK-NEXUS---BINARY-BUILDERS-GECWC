const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const { authenticateToken } = require('../middleware/auth');

// Mark attendance
const { body, validationResult } = require('express-validator');

router.post('/mark', authenticateToken, [
  body('studentId').isMongoId().withMessage('Valid studentId is required'),
  body('status').optional().isIn(['Present', 'Absent', 'Late']).withMessage('Invalid status value'),
  body('location').optional().isString(),
  body('notes').optional().isString()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  try {
    const { studentId, status = 'Present', location, notes } = req.body;

    // Check if attendance record already exists for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let attendance = await Attendance.findOne({
      studentId,
      date: { $gte: today, $lt: tomorrow }
    });

    if (attendance) {
      // Update existing record
      attendance.status = status;
      attendance.markedBy = req.user._id;
      attendance.location = location;
      attendance.notes = notes;
      await attendance.save();
    } else {
      // Create new record
      attendance = new Attendance({
        studentId,
        date: new Date(),
        status,
        markedBy: req.user._id,
        location,
        notes
      });
      await attendance.save();
    }

    await attendance.populate('studentId', 'name email');
    await attendance.populate('markedBy', 'name email');

    res.json(attendance);
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({ message: 'Failed to mark attendance', error });
  }
});

// Get all attendance records (admin, warden, security only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;
    if (!['Admin', 'Warden', 'Security'].includes(role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const attendanceRecords = await Attendance.find().populate('studentId', 'name email').populate('markedBy', 'name email');
    res.json(attendanceRecords);
  } catch (error) {
    console.error('Error fetching attendance records:', error);
    res.status(500).json({ message: 'Failed to fetch attendance records', error });
  }
});

module.exports = router;
