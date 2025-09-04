const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true
  },
  fromDate: {
    type: Date,
    required: true
  },
  toDate: {
    type: Date,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  gatePass: {
    type: String,
    default: ''
  },
  parentNotified: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: String,
    default: ''
  },
  approvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Leave', leaveSchema);
