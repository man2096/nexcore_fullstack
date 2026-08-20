#!/usr/bin/env node
/**
 * Admin Account Setup Script
 * Run this when MongoDB is running to create an admin account
 */

const mongoose = require('mongoose');
const Admin = require('./models/Admin');
require('dotenv').config();

async function createAdmin() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/nexcore';
    console.log('Connecting to MongoDB:', mongoUri);
    
    await mongoose.connect(mongoUri, { 
      useNewUrlParser: true, 
      useUnifiedTopology: true 
    });
    console.log('✅ Connected to MongoDB\n');
    
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'admin@nexcore.in' });
    if (existingAdmin) {
      console.log('⚠️  Admin account already exists!');
      console.log('📧 Email: admin@nexcore.in');
      console.log('🔑 Password: Admin@12345');
      await mongoose.disconnect();
      process.exit(0);
    }
    
    // Create new admin
    const admin = await Admin.create({
      name: 'Admin',
      email: 'admin@nexcore.in',
      password: 'Admin@12345',
      role: 'superadmin'
    });
    
    console.log('✅ Admin account created successfully!\n');
    console.log('═══════════════════════════════════════');
    console.log('📧 Email:    admin@nexcore.in');
    console.log('🔑 Password: Admin@12345');
    console.log('═══════════════════════════════════════');
    console.log('\n🌐 Access admin panel at:');
    console.log('   http://localhost:3000/#admin-login\n');
    console.log('💡 Tip: Change your password after first login!\n');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Error:', err.message);
    console.error('\nMake sure:');
    console.error('  1. MongoDB is running');
    console.error('  2. MONGO_URI in .env is correct');
    console.error('  3. You\'re in the backend directory\n');
    process.exit(1);
  }
}

createAdmin();
