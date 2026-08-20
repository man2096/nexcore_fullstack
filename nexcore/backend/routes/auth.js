const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Admin = require('../models/Admin');
const { protect, superAdmin } = require('../middleware/auth');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// ── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email, active: true }).select('+password');
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    res.json({
      success: true,
      token: signToken(admin._id),
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/auth/register  — superAdmin only (or first run) ────────────────
router.post('/register', async (req, res) => {
  try {
    // Allow first admin to be created without auth; all subsequent ones require superadmin
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      // Require valid superadmin token
      const authHeader = req.headers.authorization;
      if (!authHeader) return res.status(401).json({ success: false, message: 'Auth required' });
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const caller = await Admin.findById(decoded.id);
      if (!caller || caller.role !== 'superadmin') {
        return res.status(403).json({ success: false, message: 'Superadmin access required' });
      }
    }

    const { name, email, password, role } = req.body;
    const admin = await Admin.create({
      name, email, password,
      role: adminCount === 0 ? 'superadmin' : (role || 'admin'),
    });

    res.status(201).json({
      success: true,
      message: 'Admin created',
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'Email already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/auth/me  — get current admin ────────────────────────────────────
router.get('/me', protect, (req, res) => {
  res.json({ success: true, admin: req.admin });
});

// ── PATCH /api/auth/password  — change own password ─────────────────────────
router.patch('/password', protect, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }).withMessage('Min 8 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

  try {
    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!(await admin.comparePassword(req.body.currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password incorrect' });
    }
    admin.password = req.body.newPassword;
    await admin.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
