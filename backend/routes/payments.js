const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const { authenticateToken } = require('../middleware/auth');

// Get all payments (with role-based filtering)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let payments;
    const { role } = req.user;

    if (role === 'Admin') {
      // Admin can see all payments
      payments = await Payment.find().populate('studentId', 'name studentId');
    } else if (role === 'Staff' || role === 'Warden') {
      // Staff and Warden can see payments for students they manage
      payments = await Payment.find().populate('studentId', 'name studentId role');
      // Filter to show only student payments
      payments = payments.filter(payment => payment.studentId && payment.studentId.role === 'Student');
    } else if (role === 'Student') {
      // Students can only see their own payments
      payments = await Payment.find({ studentId: req.user._id }).populate('studentId', 'name studentId');
    } else {
      // Other roles (Security, MessManager) can see payments related to their domain
      payments = await Payment.find().populate('studentId', 'name studentId');
      // Filter based on payment type if needed
      payments = payments.filter(payment =>
        (role === 'MessManager' && payment.type === 'Mess Fee') ||
        (role === 'Security' && payment.type === 'Security Deposit') ||
        role === 'Admin' // fallback
      );
    }

    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get payment by ID
router.get('/:id', authenticateToken, getPayment, (req, res) => {
  // Check if user can access this payment
  const { role } = req.user;
  const payment = res.payment;

  if (role === 'Admin') {
    // Admin can access all payments
  } else if (role === 'Student') {
    // Students can only access their own payments
    if (payment.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
  } else if (role === 'Staff' || role === 'Warden') {
    // Staff and Warden can access student payments
    // Additional check could be added here if needed
  } else {
    // Other roles have limited access
    return res.status(403).json({ message: 'Access denied' });
  }

  res.json(res.payment);
});

// Create new payment (Admin, Staff, Warden only)
router.post('/', authenticateToken, async (req, res) => {
  const { role } = req.user;

  if (role !== 'Admin' && role !== 'Staff' && role !== 'Warden') {
    return res.status(403).json({ message: 'Access denied. Only Admin, Staff, or Warden can create payments.' });
  }

  const payment = new Payment({
    studentId: req.body.studentId,
    type: req.body.type,
    amount: req.body.amount,
    dueDate: req.body.dueDate,
    status: req.body.status || 'Pending',
    paymentMethod: req.body.paymentMethod || 'Cash',
    description: req.body.description || ''
  });

  try {
    const newPayment = await payment.save();
    res.status(201).json(newPayment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update payment (Admin, Staff, Warden only)
router.patch('/:id', authenticateToken, getPayment, async (req, res) => {
  const { role } = req.user;

  if (role !== 'Admin' && role !== 'Staff' && role !== 'Warden') {
    return res.status(403).json({ message: 'Access denied. Only Admin, Staff, or Warden can update payments.' });
  }

  if (req.body.status != null) {
    res.payment.status = req.body.status;
  }
  if (req.body.paidAmount != null) {
    res.payment.paidAmount = req.body.paidAmount;
  }
  if (req.body.paidDate != null) {
    res.payment.paidDate = req.body.paidDate;
  }
  try {
    const updatedPayment = await res.payment.save();
    res.json(updatedPayment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete payment (Admin only)
router.delete('/:id', authenticateToken, getPayment, async (req, res) => {
  const { role } = req.user;

  if (role !== 'Admin') {
    return res.status(403).json({ message: 'Access denied. Only Admin can delete payments.' });
  }

  try {
    await res.payment.remove();
    res.json({ message: 'Deleted Payment' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Middleware to get payment by ID
async function getPayment(req, res, next) {
  let payment;
  try {
    payment = await Payment.findById(req.params.id);
    if (payment == null) {
      return res.status(404).json({ message: 'Cannot find payment' });
    }
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
  res.payment = payment;
  next();
}

module.exports = router;
