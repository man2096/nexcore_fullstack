const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    active: { type: Boolean, default: true },
    source: { type: String, default: 'website' },
    unsubscribeToken: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscriber', subscriberSchema);
