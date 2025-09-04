
const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const { authenticateToken } = require('../middleware/auth');

// Add a new leave request
router.post('/add', authenticateToken, async (req, res) => {
  try {
    const { studentId, fromDate, toDate, reason } = req.body;
    const leave = new Leave({
      studentId,
      fromDate,
      toDate,
      reason,
      status: 'Pending'
    });
    await leave.save();
    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: 'Failed to add leave request', error });
  }
});

// Approve a leave request
router.post('/approve', authenticateToken, async (req, res) => {
  try {
    const { leaveId } = req.body;
    const leave = await Leave.findById(leaveId);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }
    leave.status = 'Approved';
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    await leave.save();
    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: 'Failed to approve leave request', error });
  }
});

// Get all leave requests (admin and warden only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;
    let leaves;
    if (role === 'Admin') {
      leaves = await Leave.find();
    } else if (role === 'Warden') {
      // Warden can see leaves of students and staff
      leaves = await Leave.find().populate('studentId', 'role');
      leaves = leaves.filter(leave => leave.studentId && (leave.studentId.role === 'Student' || leave.studentId.role === 'Staff'));
    } else if (role === 'Student') {
      // Student can see only their own leaves
      leaves = await Leave.find({ studentId: req.user._id });
    } else {
      // Other roles have no access
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch leave requests', error });
  }
});

module.exports = router;
