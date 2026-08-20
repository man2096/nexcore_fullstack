const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');

// Helper: generate slug from title
const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// ── GET /api/projects  — Public: list published projects ─────────────────────
router.get('/', async (req, res) => {
  try {
    const { category, featured, limit } = req.query;
    const filter = { published: true };
    if (category && category !== 'All') filter.category = category;
    if (featured === 'true') filter.featured = true;

    let query = Project.find(filter).sort({ sortOrder: 1, year: -1 });
    if (limit) query = query.limit(Number(limit));

    const projects = await query;
    res.json({ success: true, data: projects, total: projects.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/projects/:slug  — Public: single project ───────────────────────
router.get('/:slug', async (req, res) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug, published: true });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    res.json({ success: true, data: project });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/projects  — Admin: create project ──────────────────────────────
router.post('/', protect, [
  body('title').notEmpty().withMessage('Title required'),
  body('category').notEmpty().withMessage('Category required'),
  body('description').notEmpty().withMessage('Description required'),
  body('year').isInt({ min: 2000, max: 2100 }).withMessage('Valid year required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

  try {
    const data = req.body;
    data.slug = data.slug || slugify(data.title);

    // Ensure unique slug
    const existing = await Project.findOne({ slug: data.slug });
    if (existing) data.slug = `${data.slug}-${Date.now()}`;

    const project = await Project.create(data);
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/projects/:id  — Admin: update project ──────────────────────────
router.put('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    res.json({ success: true, data: project });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/projects/:id  — Admin: delete project ───────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
