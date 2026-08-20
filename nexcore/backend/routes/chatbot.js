const express = require('express');
const { body, validationResult } = require('express-validator');
const Chatbot = require('../models/Chatbot');
const router = express.Router();

// System prompt for the chatbot
const SYSTEM_PROMPT = `You are Nexcore AI, a helpful assistant for Nexcore Technologies — a leading IT agency in Ahmedabad specializing in full-stack development, cloud solutions, and AI integration.

Your responsibilities:
- Answer questions about Nexcore's services (web development, mobile apps, cloud infrastructure, AI/ML solutions)
- Help with general inquiries about the company
- Direct users to contact information for specific projects
- Be professional, friendly, and concise
- Always maintain context from the conversation history

When asked about services:
- Web Development: React, Node.js, Next.js, modern frontend frameworks
- Mobile: Flutter, React Native, iOS/Android
- Cloud: AWS, GCP, Kubernetes, serverless architecture
- AI/ML: LLMs, ML pipelines, data engineering, analytics
- DevOps: CI/CD, monitoring, infrastructure automation

For business inquiries, direct to: hello@nexcore.in
For portfolio: nexcore.in/projects`;

// ── POST /api/chatbot/message ───────────────────────────────────────────────
router.post(
  '/message',
  body('sessionId').trim().notEmpty().withMessage('Session ID is required'),
  body('message').trim().notEmpty().withMessage('Message cannot be empty').isLength({ max: 2000 }),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { sessionId, message } = req.body;
      const userAgent = req.get('user-agent') || 'unknown';

      // Get or create conversation
      let chat = await Chatbot.findOne({ sessionId });
      if (!chat) {
        chat = new Chatbot({
          sessionId,
          messages: [],
          metadata: {
            userAgent,
            ipAddress: req.ip,
          },
        });
      }

      // Add user message
      chat.messages.push({
        role: 'user',
        content: message,
        timestamp: new Date(),
      });

      // Prepare messages for AI
      const messageHistory = chat.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      // Call OpenAI API
      const aiResponse = await getAIResponse(messageHistory);

      if (!aiResponse) {
        return res.status(500).json({ success: false, message: 'Failed to get AI response' });
      }

      // Add assistant response
      chat.messages.push({
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
      });

      chat.metadata.lastMessageAt = new Date();
      await chat.save();

      res.json({
        success: true,
        message: aiResponse,
        sessionId,
      });
    } catch (err) {
      console.error('Chatbot error:', err);
      res.status(500).json({ success: false, message: 'Chatbot error' });
    }
  }
);

// ── POST /api/chatbot/init ──────────────────────────────────────────────────
router.post('/init', body('sessionId').trim().notEmpty(), async (req, res) => {
  try {
    const { sessionId } = req.body;

    let chat = await Chatbot.findOne({ sessionId });
    if (!chat) {
      chat = new Chatbot({
        sessionId,
        messages: [],
        metadata: {
          userAgent: req.get('user-agent') || 'unknown',
          ipAddress: req.ip,
        },
      });
      await chat.save();
    }

    res.json({
      success: true,
      greeting: "👋 Hi! I'm Nexcore AI. How can I help you today?",
    });
  } catch (err) {
    console.error('Chatbot init error:', err);
    res.status(500).json({ success: false, message: 'Failed to initialize chat' });
  }
});

// ── GET /api/chatbot/history ────────────────────────────────────────────────
router.get('/history/:sessionId', async (req, res) => {
  try {
    const chat = await Chatbot.findOne({ sessionId: req.params.sessionId });
    if (!chat) {
      return res.json({ success: true, messages: [] });
    }

    res.json({
      success: true,
      messages: chat.messages,
    });
  } catch (err) {
    console.error('Chatbot history error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch history' });
  }
});

// ── AI Response Handler ─────────────────────────────────────────────────────
async function getAIResponse(messageHistory) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return getFallbackResponse(messageHistory);
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          ...messageHistory,
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('OpenAI error:', data);
      return getFallbackResponse(messageHistory);
    }

    return data.choices[0].message.content;
  } catch (err) {
    console.error('OpenAI API error:', err);
    return getFallbackResponse(messageHistory);
  }
}

// Fallback responses when AI is not available
function getFallbackResponse(messageHistory) {
  const lastUserMessage = messageHistory
    .reverse()
    .find((msg) => msg.role === 'user')?.content.toLowerCase() || '';

  // Knowledge base for fallback responses
  const knowledge = {
    web: "Our Web Development services include: React, Next.js, Node.js, full-stack applications, e-commerce platforms, and PWAs. We build scalable, modern web solutions.",
    mobile: "We develop mobile apps using Flutter and React Native for iOS & Android. Our mobile solutions are fast, secure, and user-friendly.",
    cloud: "Cloud Infrastructure services: AWS, GCP, Azure, Kubernetes, serverless architecture, DevOps, CI/CD pipelines, and cloud migration.",
    ai: "AI/ML services: LLM integration, machine learning pipelines, data engineering, predictive analytics, computer vision, and intelligent automation.",
    security: "Security services: penetration testing, security audits, vulnerability assessments, compliance (GDPR, ISO), and cybersecurity consulting.",
    consulting: "Our IT Consulting includes: technology strategy, architecture design, digital transformation, legacy system modernization, and technical mentoring.",
    projects: "Our portfolio includes: PayVault (fintech), MediTrack (healthtech), GrocerX (e-commerce), DocuSense AI, ManufactPro ERP, and InsightFlow BI.",
    price: "Project pricing depends on scope and requirements. We offer flexible engagement models: fixed-price, time & material, and dedicated teams.",
    team: "Nexcore is a team of 40+ engineers, designers, and specialists based in Ahmedabad with 12+ years of combined experience.",
    hiring: "We're hiring! We look for talented developers, designers, and engineers. Send your resume to hello@nexcore.in",
    process: "Our workflow: Discovery & Planning → Design → Development → Testing → Deployment → Support & Maintenance.",
    timeline: "Project timelines vary based on complexity. We typically deliver: MVP in 8-12 weeks, custom solutions in 3-6 months.",
    contact: "📧 Email: hello@nexcore.in | 🌐 Website: nexcore.in | 📍 Ahmedabad, Gujarat, India",
    tech: "Our tech stack: React, Vue, Angular, Node.js, Python, Java, AWS, GCP, Docker, Kubernetes, PostgreSQL, MongoDB, Redis.",
    startups: "Perfect for startups! We offer MVP development, rapid prototyping, and scalable architecture at competitive rates.",
  };

  // Check each keyword
  for (const [keyword, response] of Object.entries(knowledge)) {
    if (lastUserMessage.includes(keyword)) {
      return response;
    }
  }

  // Pattern matching for common questions
  if (lastUserMessage.includes('how') || lastUserMessage.includes('what is')) {
    return "Great question! To give you the best answer, could you be more specific? Ask about our services, projects, team, pricing, or how to get in touch.";
  }

  if (lastUserMessage.includes('help') || lastUserMessage.includes('?')) {
    return "I'm here to help! You can ask me about: services, projects, pricing, team, hiring, technology stack, or how to contact us. What would you like to know?";
  }

  if (lastUserMessage.includes('thanks') || lastUserMessage.includes('thank you')) {
    return "You're welcome! Feel free to reach out at hello@nexcore.in if you'd like to discuss a project. Excited to work with you! 🚀";
  }

  if (lastUserMessage.includes('hello') || lastUserMessage.includes('hi')) {
    return "Hey there! 👋 Welcome to Nexcore Technologies. What can I help you with today? Ask about our services, recent projects, or anything else!";
  }

  // Default fallback
  return "Thanks for your interest! I can help with questions about our services, projects, pricing, and team. Feel free to contact us directly at hello@nexcore.in for detailed discussions. 😊";
}

module.exports = router;
