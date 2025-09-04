const express = require('express');
const router = express.Router();
const PushNotification = require('../models/PushNotification');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Get all notifications for a user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const notifications = await PushNotification.find({ recipientId: req.user._id })
      .populate('senderId', 'name email')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get unread notification count
router.get('/unread-count', authenticateToken, async (req, res) => {
  try {
    const count = await PushNotification.countDocuments({
      recipientId: req.user._id,
      isRead: false
    });

    res.json({ count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new push notification
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, message, type, recipientId, priority } = req.body;

    // Validate recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    const notification = new PushNotification({
      title,
      message,
      type: type || 'info',
      recipientId,
      senderId: req.user._id,
      priority: priority || 'medium'
    });

    await notification.save();

    // Populate sender info before returning
    await notification.populate('senderId', 'name email');

    res.status(201).json(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark notification as read
router.patch('/:id/read', authenticateToken, async (req, res) => {
  try {
    const notification = await PushNotification.findOneAndUpdate(
      { _id: req.params.id, recipientId: req.user._id },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json(notification);
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark all notifications as read
router.patch('/mark-all-read', authenticateToken, async (req, res) => {
  try {
    await PushNotification.updateMany(
      { recipientId: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a notification
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const notification = await PushNotification.findOneAndDelete({
      _id: req.params.id,
      recipientId: req.user._id
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send notification to all users (admin only)
router.post('/broadcast', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Only Admin can broadcast notifications.' });
    }

    const { title, message, type, priority } = req.body;

    const users = await User.find({}, '_id');
    const notifications = users.map(user => ({
      title,
      message,
      type: type || 'info',
      recipientId: user._id,
      senderId: req.user._id,
      priority: priority || 'medium'
    }));

    await PushNotification.insertMany(notifications);

    res.status(201).json({
      message: `Notification sent to ${users.length} users`,
      count: users.length
    });
  } catch (error) {
    console.error('Error broadcasting notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
