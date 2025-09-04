const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const PushNotification = require('../models/PushNotification');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Get all events (with role-based filtering)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { type, status, startDate, endDate } = req.query;
    const { role } = req.user;

    let query = {};

    if (type) query.type = type;
    if (status) query.status = status;
    if (startDate && endDate) {
      query.startDate = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    // Role-based filtering
    if (role === 'Student') {
      // Students can see public events and events they're participating in
      query.$or = [
        { isPublic: true },
        { participants: req.user._id }
      ];
    } else if (role === 'Staff' || role === 'Warden') {
      // Staff and Warden can see all events
      // No additional filtering needed
    } else if (role === 'Admin') {
      // Admin can see all events
      // No additional filtering needed
    } else {
      // Other roles can only see public events
      query.isPublic = true;
    }

    const events = await Event.find(query)
      .populate('organizerId', 'name email')
      .populate('participants', 'name email')
      .sort({ startDate: 1 });

    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single event
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizerId', 'name email')
      .populate('participants', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new event (Admin, Staff, Warden only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;

    // Check if user has permission to create events
    if (role !== 'Admin' && role !== 'Staff' && role !== 'Warden') {
      return res.status(403).json({ message: 'Access denied. Only Admin, Staff, or Warden can create events.' });
    }

    const {
      title,
      description,
      type,
      startDate,
      endDate,
      location,
      maxParticipants,
      isPublic,
      tags
    } = req.body;

    const event = new Event({
      title,
      description,
      type: type || 'other',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      location,
      organizerId: req.user._id,
      maxParticipants,
      isPublic: isPublic !== false,
      tags: tags || []
    });

    await event.save();

    // Populate organizer info
    await event.populate('organizerId', 'name email');

    // Send notification to all users if public event
    if (event.isPublic) {
      const users = await User.find({ _id: { $ne: req.user._id } }, '_id');
      const notifications = users.map(user => ({
        title: `New Event: ${event.title}`,
        message: `A new ${event.type} event has been scheduled for ${new Date(event.startDate).toLocaleDateString()}`,
        type: 'info',
        recipientId: user._id,
        senderId: req.user._id,
        priority: 'low'
      }));

      await PushNotification.insertMany(notifications);
    }

    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update event (organizer or admin only)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the organizer or admin
    const { role } = req.user;
    if (event.organizerId.toString() !== req.user._id.toString() && role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        event[key] = updates[key];
      }
    });

    await event.save();

    // Populate updated event
    await event.populate('organizerId', 'name email');
    await event.populate('participants', 'name email');

    // Send update notification to participants
    if (event.participants.length > 0) {
      const notifications = event.participants.map(participantId => ({
        title: `Event Updated: ${event.title}`,
        message: `The event details have been updated. Please check the latest information.`,
        type: 'info',
        recipientId: participantId,
        senderId: req.user._id,
        priority: 'medium'
      }));

      await PushNotification.insertMany(notifications);
    }

    res.json(event);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Join event
router.post('/:id/join', authenticateToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if event is full
    if (event.maxParticipants && event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Check if user is already a participant
    if (event.participants.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already joined this event' });
    }

    event.participants.push(req.user._id);
    await event.save();

    // Send notification to organizer
    const notification = new PushNotification({
      title: 'New Participant',
      message: `Someone has joined your event: ${event.title}`,
      type: 'success',
      recipientId: event.organizerId,
      senderId: req.user._id,
      priority: 'low'
    });

    await notification.save();

    res.json({ message: 'Successfully joined the event' });
  } catch (error) {
    console.error('Error joining event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Leave event
router.post('/:id/leave', authenticateToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const participantIndex = event.participants.indexOf(req.user._id);
    if (participantIndex === -1) {
      return res.status(400).json({ message: 'Not a participant of this event' });
    }

    event.participants.splice(participantIndex, 1);
    await event.save();

    res.json({ message: 'Successfully left the event' });
  } catch (error) {
    console.error('Error leaving event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete event (organizer or admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the organizer or admin
    const { role } = req.user;
    if (event.organizerId.toString() !== req.user._id.toString() && role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await Event.findByIdAndDelete(req.params.id);

    // Send cancellation notification to participants
    if (event.participants.length > 0) {
      const notifications = event.participants.map(participantId => ({
        title: 'Event Cancelled',
        message: `The event "${event.title}" has been cancelled.`,
        type: 'warning',
        recipientId: participantId,
        senderId: req.user._id,
        priority: 'high'
      }));

      await PushNotification.insertMany(notifications);
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
