const mongoose = require('mongoose');

const ChatbotSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  messages: [
    {
      role: {
        type: String,
        enum: ['user', 'assistant'],
        required: true,
      },
      content: {
        type: String,
        required: true,
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  metadata: {
    userAgent: String,
    ipAddress: String,
    startedAt: {
      type: Date,
      default: Date.now,
    },
    lastMessageAt: Date,
  },
});

ChatbotSchema.index({ 'metadata.startedAt': 1 }, { expireAfterSeconds: 86400 }); // Auto-delete after 24 hours

module.exports = mongoose.model('Chatbot', ChatbotSchema);
