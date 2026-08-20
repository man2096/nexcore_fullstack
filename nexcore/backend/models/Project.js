const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: {
      type: String,
      required: true,
      enum: ['Web App', 'Mobile', 'Cloud', 'AI / ML', 'Enterprise'],
    },
    subCategory: { type: String },
    description: { type: String, required: true },
    techStack: [{ type: String }],
    thumbnail: { type: String }, // emoji or image URL
    thumbnailBg: { type: String }, // CSS gradient class
    year: { type: Number, required: true },
    highlights: [{ type: String }],
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ category: 1, published: 1 });
projectSchema.index({ featured: 1 });
projectSchema.index({ slug: 1 });

module.exports = mongoose.model('Project', projectSchema);
