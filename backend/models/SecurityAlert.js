const mongoose = require('mongoose');

const securityAlertSchema = new mongoose.Schema({
  type: { type: String, enum: ['General', 'Emergency', 'Suspicious Activity', 'Maintenance'], default: 'General' },
  title: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Low' },
  location: { type: String, default: '' },
  status: { type: String, enum: ['Active', 'Resolved'], default: 'Active' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reportedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SecurityAlert', securityAlertSchema);
