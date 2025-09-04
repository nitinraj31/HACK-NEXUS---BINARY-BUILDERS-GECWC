const express = require('express');
const router = express.Router();
const SecurityAlert = require('../models/SecurityAlert');
const { authenticateToken } = require('../middleware/auth');

// Add a new alert
router.post('/add', authenticateToken, async (req, res) => {
  try {
    const { type, title, description, priority, location } = req.body;
    const alert = new SecurityAlert({
      type,
      title,
      description,
      priority,
      location,
      reportedBy: req.user._id
    });
    await alert.save();
    res.status(201).json(alert);
  } catch (error) {
    console.error('Error adding alert:', error);
    res.status(500).json({ message: 'Failed to add alert', error });
  }
});

// Resolve an alert
router.post('/resolve', authenticateToken, async (req, res) => {
  try {
    const { alertId } = req.body;
    const alert = await SecurityAlert.findById(alertId);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    alert.status = 'Resolved';
    await alert.save();
    res.json(alert);
  } catch (error) {
    console.error('Error resolving alert:', error);
    res.status(500).json({ message: 'Failed to resolve alert', error });
  }
});

// Get all alerts (admin, warden, security only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;
    if (!['Admin', 'Warden', 'Security'].includes(role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const alerts = await SecurityAlert.find().populate('reportedBy', 'name email');
    res.json(alerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ message: 'Failed to fetch alerts', error });
  }
});

module.exports = router;
