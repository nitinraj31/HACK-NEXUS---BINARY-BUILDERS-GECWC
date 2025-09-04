const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  number: {
    type: String,
    required: true,
    unique: true
  },
  hostel: {
    type: String,
    required: true,
    enum: ['A', 'B', 'C', 'D']
  },
  type: {
    type: String,
    required: true,
    enum: ['Single', 'Double', 'Triple', 'Suite']
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    max: 4
  },
  occupied: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    required: true,
    enum: ['Available', 'Occupied', 'Maintenance', 'Reserved'],
    default: 'Available'
  },
  rent: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    type: String,
    required: true,
    enum: ['Near Entrance', 'Central', 'Quiet Area', 'Near Facilities']
  },
  floor: {
    type: Number,
    required: true,
    min: 0
  },
  amenities: [{
    type: String,
    enum: ['AC', 'WiFi', 'Laundry', 'Gym', 'Study Room', 'Kitchen']
  }],
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  description: {
    type: String
  },
  cleanliness: {
    type: String,
    enum: ['Excellent', 'Good', 'Moderate', 'Poor'],
    default: 'Good'
  }
}, {
  timestamps: true
});

// Virtual for available capacity
roomSchema.virtual('availableCapacity').get(function() {
  return this.capacity - this.occupied;
});

// Index for efficient queries
roomSchema.index({ hostel: 1, status: 1 });
roomSchema.index({ rent: 1 });
roomSchema.index({ location: 1 });

module.exports = mongoose.model('Room', roomSchema);
