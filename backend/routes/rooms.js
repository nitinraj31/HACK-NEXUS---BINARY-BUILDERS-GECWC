const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const roomRecommendationEngine = require('../utils/roomRecommendation');

// Get all rooms (with role-based filtering)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;
    const { status, hostel, type, search } = req.query;

    let query = {};

    // Add filters
    if (status) query.status = status;
    if (hostel) query.hostel = hostel;
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { number: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Role-based access control
    if (role === 'Student') {
      // Students can only see available rooms
      query.status = 'Available';
    } else if (role === 'Warden') {
      // Wardens can see all rooms in their hostel (assuming hostel assignment)
      // For now, wardens can see all rooms
    } else if (role === 'Admin') {
      // Admin can see all rooms
    } else {
      // Other roles have limited access
      query.status = 'Available';
    }

    const rooms = await Room.find(query)
      .populate('students', 'name studentId email')
      .sort({ hostel: 1, number: 1 });

    res.json(rooms);
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single room
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('students', 'name studentId email');

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json(room);
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new room (Admin and Warden only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;

    if (role !== 'Admin' && role !== 'Warden') {
      return res.status(403).json({ message: 'Access denied. Only Admin and Warden can create rooms.' });
    }

    const {
      number,
      hostel,
      type,
      capacity,
      rent,
      location,
      floor,
      amenities,
      description
    } = req.body;

    // Validate required fields
    if (!number || !hostel || !type || !capacity || !rent || !location || floor === undefined) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const room = new Room({
      number,
      hostel,
      type,
      capacity,
      rent,
      location,
      floor,
      amenities: amenities || [],
      description
    });

    await room.save();
    res.status(201).json(room);
  } catch (error) {
    console.error('Error creating room:', error);
    if (error.code === 11000) {
      res.status(400).json({ message: 'Room number already exists' });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
});

// Update room (Admin and Warden only)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;

    if (role !== 'Admin' && role !== 'Warden') {
      return res.status(403).json({ message: 'Access denied. Only Admin and Warden can update rooms.' });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        room[key] = updates[key];
      }
    });

    await room.save();
    await room.populate('students', 'name studentId email');

    res.json(room);
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete room (Admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;

    if (role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Only Admin can delete rooms.' });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if room has students
    if (room.students && room.students.length > 0) {
      return res.status(400).json({ message: 'Cannot delete room with assigned students' });
    }

    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Allocate student to room (Admin and Warden only)
router.post('/:id/allocate', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;

    if (role !== 'Admin' && role !== 'Warden') {
      return res.status(403).json({ message: 'Access denied. Only Admin and Warden can allocate rooms.' });
    }

    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({ message: 'Student ID is required' });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if room is available
    if (room.status !== 'Available' && room.status !== 'Occupied') {
      return res.status(400).json({ message: 'Room is not available for allocation' });
    }

    // Check capacity
    if (room.occupied >= room.capacity) {
      return res.status(400).json({ message: 'Room is at full capacity' });
    }

    // Check if student already has a room
    if (student.roomNumber) {
      return res.status(400).json({ message: 'Student already has a room assigned' });
    }

    // Allocate room
    room.students.push(studentId);
    room.occupied += 1;
    if (room.occupied >= room.capacity) {
      room.status = 'Occupied';
    }

    student.roomNumber = room.number;

    await room.save();
    await student.save();

    await room.populate('students', 'name studentId email');

    res.json({
      message: 'Student allocated successfully',
      room,
      student: {
        id: student._id,
        name: student.name,
        studentId: student.studentId,
        roomNumber: student.roomNumber
      }
    });
  } catch (error) {
    console.error('Error allocating room:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove student from room (Admin and Warden only)
router.post('/:id/remove-student', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;

    if (role !== 'Admin' && role !== 'Warden') {
      return res.status(403).json({ message: 'Access denied. Only Admin and Warden can remove students from rooms.' });
    }

    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({ message: 'Student ID is required' });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if student is in this room
    const studentIndex = room.students.indexOf(studentId);
    if (studentIndex === -1) {
      return res.status(400).json({ message: 'Student is not assigned to this room' });
    }

    // Remove student from room
    room.students.splice(studentIndex, 1);
    room.occupied = Math.max(0, room.occupied - 1);
    if (room.occupied < room.capacity) {
      room.status = 'Available';
    }

    student.roomNumber = '';

    await room.save();
    await student.save();

    await room.populate('students', 'name studentId email');

    res.json({
      message: 'Student removed from room successfully',
      room,
      student: {
        id: student._id,
        name: student.name,
        studentId: student.studentId,
        roomNumber: student.roomNumber
      }
    });
  } catch (error) {
    console.error('Error removing student from room:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get room recommendations for a student
router.get('/:studentId/recommendations', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;

    // Only students can get their own recommendations, or admin/warden can get for any student
    if (role === 'Student' && req.params.studentId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const student = await User.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Get available rooms
    const availableRooms = await Room.find({ status: 'Available' });

    // Get recommendations
    const recommendations = await roomRecommendationEngine.getRecommendations(
      req.params.studentId,
      availableRooms,
      5
    );

    res.json(recommendations);
  } catch (error) {
    console.error('Error getting room recommendations:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get room statistics (Admin and Warden only)
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;

    if (role !== 'Admin' && role !== 'Warden') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const stats = await Room.aggregate([
      {
        $group: {
          _id: null,
          totalRooms: { $sum: 1 },
          availableRooms: {
            $sum: { $cond: [{ $eq: ['$status', 'Available'] }, 1, 0] }
          },
          occupiedRooms: {
            $sum: { $cond: [{ $eq: ['$status', 'Occupied'] }, 1, 0] }
          },
          maintenanceRooms: {
            $sum: { $cond: [{ $eq: ['$status', 'Maintenance'] }, 1, 0] }
          },
          reservedRooms: {
            $sum: { $cond: [{ $eq: ['$status', 'Reserved'] }, 1, 0] }
          },
          totalCapacity: { $sum: '$capacity' },
          totalOccupied: { $sum: '$occupied' },
          totalRevenue: { $sum: { $multiply: ['$occupied', '$rent'] } }
        }
      }
    ]);

    const result = stats[0] || {
      totalRooms: 0,
      availableRooms: 0,
      occupiedRooms: 0,
      maintenanceRooms: 0,
      reservedRooms: 0,
      totalCapacity: 0,
      totalOccupied: 0,
      totalRevenue: 0
    };

    result.occupancyRate = result.totalCapacity > 0
      ? ((result.totalOccupied / result.totalCapacity) * 100).toFixed(2)
      : 0;

    res.json(result);
  } catch (error) {
    console.error('Error getting room statistics:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
