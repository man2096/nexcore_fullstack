const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const Subscriber = require('../models/Subscriber');
const { protect } = require('../middleware/auth');

// ── POST /api/newsletter/subscribe ───────────────────────────────────────────
router.post('/subscribe', [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

  try {
    const { email } = req.body;
    const existing = await Subscriber.findOne({ email });

    if (existing) {
      if (!existing.active) {
        existing.active = true;
        await existing.save();
        return res.json({ success: true, message: 'Welcome back! You\'ve been re-subscribed.' });
      }
      return res.json({ success: true, message: 'You\'re already subscribed.' });
    }

    await Subscriber.create({
      email,
      unsubscribeToken: uuidv4(),
      source: req.body.source || 'website',
    });

    res.status(201).json({ success: true, message: 'Subscribed successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/newsletter/unsubscribe/:token ────────────────────────────────────
router.get('/unsubscribe/:token', async (req, res) => {
  try {
    const sub = await Subscriber.findOne({ unsubscribeToken: req.params.token });
    if (!sub) return res.status(404).json({ success: false, message: 'Token not found' });
    sub.active = false;
    await sub.save();
    res.json({ success: true, message: 'Unsubscribed successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/newsletter  — Admin: list subscribers ───────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const { active, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (active !== undefined) filter.active = active === 'true';

    const [subscribers, total] = await Promise.all([
      Subscriber.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
      Subscriber.countDocuments(filter),
    ]);
    res.json({ success: true, data: subscribers, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/newsletter/:id  — Admin: delete subscriber ────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const subscriber = await Subscriber.findByIdAndDelete(req.params.id);
    if (!subscriber) {
      return res.status(404).json({ success: false, message: 'Subscriber not found' });
    }
    res.json({ success: true, message: 'Subscriber deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
