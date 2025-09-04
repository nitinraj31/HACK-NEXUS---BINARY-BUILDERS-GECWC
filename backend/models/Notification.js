const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  senderRole: { type: String, enum: ['Admin', 'Warden'], required: true },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['unread', 'read'], default: 'unread' },
  targetUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] // optional, if empty means broadcast
});

module.exports = mongoose.model('Notification', NotificationSchema);
