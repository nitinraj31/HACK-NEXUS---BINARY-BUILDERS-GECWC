const express = require('express');
const router = express.Router();
const Visitor = require('../models/Visitor');
const { authenticateToken } = require('../middleware/auth');

// Add a new visitor
router.post('/add', authenticateToken, async (req, res) => {
  try {
    const { name, phone, purpose, studentId } = req.body;
    const visitor = new Visitor({
      name,
      phone,
      purpose,
      studentId
    });
    await visitor.save();
    res.status(201).json(visitor);
  } catch (error) {
    console.error('Error adding visitor:', error);
    res.status(500).json({ message: 'Failed to add visitor', error });
  }
});

// Check in a visitor
router.post('/checkin', authenticateToken, async (req, res) => {
  try {
    const { visitorId } = req.body;
    const visitor = await Visitor.findById(visitorId);
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' });
    }
    visitor.status = 'Checked In';
    await visitor.save();
    res.json(visitor);
  } catch (error) {
    console.error('Error checking in visitor:', error);
    res.status(500).json({ message: 'Failed to check in visitor', error });
  }
});

// Get all visitors (admin, warden, security only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;
    if (!['Admin', 'Warden', 'Security'].includes(role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const visitors = await Visitor.find().populate('studentId', 'name email');
    res.json(visitors);
  } catch (error) {
    console.error('Error fetching visitors:', error);
    res.status(500).json({ message: 'Failed to fetch visitors', error });
  }
});

module.exports = router;
