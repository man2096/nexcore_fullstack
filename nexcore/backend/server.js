require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();

// ── Security & parsing ────────────────────────────────────────────────────────
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ── CORS ──────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:5500', // Live Server / VS Code
  'http://127.0.0.1:5500',
];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

// ── Rate limiting ─────────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { success: false, message: 'Too many form submissions. Please try again in an hour.' },
});
app.use('/api/', globalLimiter);
app.use('/api/contact', contactLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/newsletter', require('./routes/newsletter'));
app.use('/api/chatbot', require('./routes/chatbot'));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ── Serve frontend in production ──────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/public')));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
    }
  });
}

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message,
  });
});

// ── MongoDB connection & server start ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nexcore';

mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('✅ MongoDB connected:', mongoose.connection.host);
    await seedDefaultProjects();
    app.listen(PORT, () => console.log(`🚀 Nexcore API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

// ── Seed default portfolio projects on first run ──────────────────────────────
async function seedDefaultProjects() {
  const Project = require('./models/Project');
  const count = await Project.countDocuments();
  if (count > 0) return;

  const projects = [
    {
      title: 'PayVault — Banking Dashboard',
      slug: 'payvault-banking-dashboard',
      category: 'Web App',
      subCategory: 'Fintech',
      description: 'Real-time transaction platform handling ₹500Cr+ monthly volume with fraud detection.',
      techStack: ['React', 'Node.js', 'AWS', 'PostgreSQL'],
      thumbnail: '💳',
      thumbnailBg: 'wt1',
      year: 2024,
      highlights: ['₹500Cr+ monthly volume', 'Real-time fraud detection', 'Zero-downtime deployment'],
      featured: true,
      sortOrder: 1,
    },
    {
      title: 'MediTrack Patient App',
      slug: 'meditrack-patient-app',
      category: 'Mobile',
      subCategory: 'Healthtech',
      description: 'Flutter app for 200+ hospitals, managing appointments, prescriptions and lab reports.',
      techStack: ['Flutter', 'Firebase', 'Node.js'],
      thumbnail: '🏥',
      thumbnailBg: 'wt2',
      year: 2024,
      highlights: ['200+ hospitals onboarded', '1M+ active patients', '4.8⭐ app store rating'],
      featured: true,
      sortOrder: 2,
    },
    {
      title: 'GrocerX — Hyperlocal Delivery',
      slug: 'grocerx-hyperlocal-delivery',
      category: 'Cloud',
      subCategory: 'E-commerce',
      description: '10-minute delivery platform scaled to 50 cities with ML demand forecasting.',
      techStack: ['Python', 'GCP', 'ML', 'React Native'],
      thumbnail: '🛒',
      thumbnailBg: 'wt3',
      year: 2023,
      highlights: ['50 cities', '10-min delivery SLA', 'ML demand forecasting'],
      sortOrder: 3,
    },
    {
      title: 'DocuSense AI',
      slug: 'docusense-ai',
      category: 'AI / ML',
      subCategory: 'SaaS',
      description: 'LLM-powered document intelligence for legal firms — 90% faster contract review.',
      techStack: ['LangChain', 'OpenAI', 'FastAPI', 'React'],
      thumbnail: '🤖',
      thumbnailBg: 'wt4',
      year: 2025,
      highlights: ['90% faster review', 'GPT-4 integration', 'SOC 2 compliant'],
      featured: true,
      sortOrder: 4,
    },
    {
      title: 'ManufactPro ERP',
      slug: 'manufactpro-erp',
      category: 'Enterprise',
      subCategory: 'ERP',
      description: 'Custom ERP for 3 manufacturing plants replacing SAP at 40% of the cost.',
      techStack: ['React', 'PostgreSQL', 'Node.js', 'Docker'],
      thumbnail: '🏭',
      thumbnailBg: 'wt5',
      year: 2023,
      highlights: ['40% cost vs SAP', '3 plants integrated', '99.9% uptime'],
      sortOrder: 5,
    },
    {
      title: 'InsightFlow BI Platform',
      slug: 'insightflow-bi-platform',
      category: 'Web App',
      subCategory: 'Analytics',
      description: 'Real-time business intelligence dashboard for a 500-person retail chain.',
      techStack: ['D3.js', 'Kafka', 'Redis', 'Node.js'],
      thumbnail: '📊',
      thumbnailBg: 'wt6',
      year: 2025,
      highlights: ['500-person retail chain', 'Real-time analytics', 'Custom KPI builder'],
      sortOrder: 6,
    },
  ];

  await Project.insertMany(projects);
  console.log('🌱 Seeded default projects');
}
