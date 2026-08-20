# Admin Panel Setup Guide

## Access the Admin Panel

1. **Website Admin Link**: Click the **🔐 Admin** button in the top-right corner of the website
2. **Direct URL**: Navigate to `http://localhost:3000/#admin-login`

## Create Your First Admin Account

### Via API (Using cURL or Postman):

```bash
# First admin (superadmin) - no auth required
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin Name",
    "email": "admin@nexcore.in",
    "password": "YourSecurePassword123"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Admin created",
  "admin": {
    "id": "...",
    "name": "Admin Name",
    "email": "admin@nexcore.in",
    "role": "superadmin"
  }
}
```

### Via Node.js Terminal:

```bash
cd backend
node
```

```javascript
const Admin = require('./models/Admin');
const mongoose = require('mongoose');

// Connect to MongoDB first
await mongoose.connect('mongodb://localhost:27017/nexcore');

// Create admin
const admin = await Admin.create({
  name: 'Admin Name',
  email: 'admin@nexcore.in',
  password: 'YourSecurePassword123'
});

console.log('Admin created:', admin);
process.exit(0);
```

## Login to Admin Panel

1. Click **🔐 Admin** button on website
2. Enter your email and password
3. Click **Login**

## Admin Dashboard Features

### 📊 Dashboard
- View statistics: Total contacts, projects, subscribers, pending contacts

### 📧 Contacts
- View all contact form submissions
- Delete contacts
- See submission details (name, email, service, etc.)

### 🚀 Projects
- View all portfolio projects
- Edit/delete projects
- Add new projects (coming soon)

### 📰 Newsletter
- View all newsletter subscribers
- Remove subscribers
- See subscription date

## Admin Routes (Protected - Require JWT Token)

All admin routes require a valid JWT token in the `Authorization` header:
```
Authorization: Bearer <token>
```

### Contact Management
- `GET /api/contact` - List all contacts
- `GET /api/contact/:id` - Get single contact
- `PATCH /api/contact/:id` - Update contact status
- `DELETE /api/contact/:id` - Delete contact

### Projects Management
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `PATCH /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Newsletter Management
- `GET /api/newsletter` - List subscribers
- `DELETE /api/newsletter/:id` - Remove subscriber

### Authentication
- `POST /api/auth/login` - Login and get token
- `GET /api/auth/me` - Get current admin info
- `POST /api/auth/register` - Create new admin (superadmin only)
- `PATCH /api/auth/password` - Change password

## Security Notes

⚠️ **Important:**
- Change the default `JWT_SECRET` in `.env` for production
- Use strong passwords (min 8 characters)
- Keep your login credentials confidential
- Only share superadmin access with trusted team members
- Tokens expire after 7 days by default

## Create Additional Admin Accounts

As a superadmin, create additional admin accounts via API:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_superadmin_token>" \
  -d '{
    "name": "Another Admin",
    "email": "admin2@nexcore.in",
    "password": "AnotherPassword123",
    "role": "admin"
  }'
```

## Troubleshooting

**"Login failed"**
- Verify email and password are correct
- Ensure MongoDB is running
- Check backend server logs

**"API error"**
- Verify backend is running on port 5000
- Check token is valid (not expired)
- Review console errors in browser DevTools

**"Missing admin routes"**
- Ensure you've restarted the backend after updating routes
- Check that middleware is correctly installed
