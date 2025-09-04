const express = require('express');

const router = express.Router();
const Notification = require('../models/Notification');
const { authenticateToken } = require('../middleware/auth');

// Create a new notification - only Admin and Warden
router.post('/', authenticateToken, async (req, res) => {
  if (!['Admin', 'Warden'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient role' });
  }
  try {
    const { title, message, targetUsers } = req.body;
    const senderRole = req.user.role;

    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    const notification = new Notification({
      title,
      message,
      senderRole,
      targetUsers: targetUsers || []
    });

    await notification.save();
    res.status(201).json(notification);
  } catch (err) {
    console.error('Error creating notification:', err);
    res.status(500).json({ message: 'Failed to create notification' });
  }
});

// Get notifications for current user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    // Fetch notifications targeted to user or broadcast (empty targetUsers)
    const notifications = await Notification.find({
      $or: [
        { targetUsers: { $exists: true, $size: 0 } },
        { targetUsers: userId }
      ]
    }).sort({ createdAt: -1 });

    res.json(notifications);
  } catch (err) {
    console.error('Error fetching notifications:', err);
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.patch('/:id/read', authenticateToken, async (req, res) => {
  try {
    const notificationId = req.params.id;
    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    notification.status = 'read';
    await notification.save();
    res.json(notification);
  } catch (err) {
    console.error('Error updating notification:', err);
    res.status(500).json({ message: 'Failed to update notification' });
  }
});

module.exports = router;
