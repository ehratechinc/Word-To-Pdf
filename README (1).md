# 📄 DocuConvert - Word to PDF Converter

A modern, production-grade web application for converting DOCX files to PDF with an elegant UI, dark mode support, and full backend integration capabilities.

## 🎯 Features

✨ **Core Features:**
- 🎨 Modern glassmorphic UI with gradient backgrounds
- 📱 Fully responsive design (mobile, tablet, desktop)
- 🌙 Dark mode toggle with persistent storage
- 🎯 Drag-and-drop file upload
- ⚡ Real-time progress indicator
- 🎪 Animated loading states and transitions
- 🔔 Toast notifications for user feedback
- 📊 File preview with size information

🔧 **Technical Features:**
- Pure HTML5, CSS3, JavaScript (no external frameworks required)
- Frontend demo mode (simulated conversion)
- Optional Node.js/Express backend integration
- LibreOffice API support for real conversions
- CORS enabled for cross-origin requests
- File validation (type & size)
- Secure file handling

## 📁 Project Structure

```
docuconvert/
├── index.html                 # Frontend-only demo (simulated conversion)
├── index-with-backend.html    # Frontend with API integration support
├── server.js                  # Express.js backend server
├── package.json              # Node.js dependencies
└── README.md                 # This file
```

## 🚀 Quick Start

### Option 1: Frontend Demo (No Backend Required)

Simply open `index.html` in your browser:

```bash
# Using Python (if installed)
python -m http.server 8000

# Using Node.js http-server
npx http-server

# Or just open index.html directly in your browser
```

Then navigate to `http://localhost:8000` (or your server URL)

**Note:** In demo mode, conversions are simulated but the UI experience is fully functional.

---

### Option 2: Full Backend Setup (Real Conversion)

#### Prerequisites
- **Node.js** (v14.0.0 or higher)
- **npm** (v6.0.0 or higher)
- **LibreOffice** (for actual DOCX→PDF conversion)

#### Step 1: Install LibreOffice

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install libreoffice
```

**macOS:**
```bash
brew install libreoffice
```

**Windows:**
Download from [libreoffice.org](https://www.libreoffice.org/download/)

**Verify Installation:**
```bash
soffice --version
```

#### Step 2: Install Dependencies

```bash
# Navigate to project directory
cd docuconvert

# Install Node packages
npm install
```

#### Step 3: Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Expected output:
```
==================================================
DocuConvert API Server
==================================================
Server running on http://localhost:3000
Health check: http://localhost:3000/api/health
==================================================
```

#### Step 4: Run Frontend with Backend

Use `index-with-backend.html` instead of `index.html`:

```bash
# From another terminal, serve the frontend
python -m http.server 8000

# Or use Node http-server
npx http-server
```

The app will automatically detect the backend and switch from "Demo Mode" to "Backend Connected".

---

## 🔧 Configuration

### Backend API URL

If your backend is on a different server, update the `API_URL` in `index-with-backend.html`:

```javascript
// Line ~390 in script section
const API_URL = 'http://your-server.com:3000/api'; // Change this
```

### Environment Variables (Optional)

Create a `.env` file in the backend directory:

```env
PORT=3000
NODE_ENV=production
```

---

## 📡 API Endpoints

### Health Check
```
GET /api/health

Response:
{
  "status": "ok",
  "message": "DocuConvert API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Convert Document
```
POST /api/convert

Form Data:
- file: File (multipart)
- quality: 'high' | 'medium' | 'low' (optional)
- format: 'A4' | 'letter' | 'legal' (optional)

Response:
{
  "success": true,
  "message": "Conversion successful",
  "data": {
    "filename": "document.pdf",
    "size": "245.67 KB",
    "url": "/api/download/document.pdf",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

### Download PDF
```
GET /api/download/:filename

Response: PDF file (binary)
```

### Check File Status
```
GET /api/status/:filename

Response:
{
  "exists": true,
  "size": 251234,
  "created": "2024-01-15T10:30:00.000Z",
  "modified": "2024-01-15T10:30:00.000Z"
}
```

---

## 🎨 Design System

### Color Palette
- **Primary:** `#0f4c75` (Deep Blue)
- **Secondary:** `#3282b8` (Sky Blue)
- **Accent:** `#d4a574` (Gold)
- **Success:** `#06a77d` (Teal)
- **Error:** `#d62828` (Red)
- **Warning:** `#f77f00` (Orange)

### Typography
- **Display Font:** Playfair Display (serif) - headlines
- **Body Font:** DM Sans (sans-serif) - content

### Icons
- Font Awesome 6.4.0
- 100+ icon options for customization

---

## 📱 Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ Full | Latest 2 versions |
| Firefox | ✅ Full | Latest 2 versions |
| Safari | ✅ Full | Latest 2 versions |
| Edge | ✅ Full | Latest 2 versions |
| IE11 | ❌ Not supported | Use modern browser |

---

## 🛡️ Security Considerations

1. **File Validation**
   - Only accepts .docx and .doc files
   - Maximum file size: 50MB
   - MIME type verification

2. **Upload Security**
   - Files stored in temporary upload directory
   - Automatic cleanup after download
   - No files permanently stored

3. **Path Traversal Prevention**
   - Secure file path handling
   - Directory traversal checks

4. **CORS Configuration**
   - Configurable origins
   - Credentials not included by default

---

## 🐛 Troubleshooting

### "LibreOffice not found" Error
```
Error: LibreOffice is not installed...
```

**Solution:** Install LibreOffice following the steps in "Install LibreOffice" section above.

### "Backend unavailable" Warning
```
ℹ Running in Demo Mode - Backend unavailable
```

**Solution:**
1. Ensure backend server is running: `npm run dev`
2. Check if port 3000 is available: `lsof -i :3000`
3. Verify frontend API_URL matches backend URL
4. Check browser console for specific errors

### CORS Errors
```
Access to XMLHttpRequest from origin blocked by CORS policy
```

**Solution:**
- Ensure backend is running with CORS enabled
- Check `API_URL` in frontend matches backend address
- Backend runs on http://localhost:3000 by default

### Large File Handling
If experiencing issues with large files:
1. Check available disk space
2. Verify temp directory permissions
3. Increase timeout in server.js (line ~200)

---

## 🚀 Deployment

### Deploy Frontend (Static Hosting)

**Netlify:**
```bash
# Drag and drop index-with-backend.html to Netlify
# Update API_URL to your production backend
```

**Vercel:**
```bash
# Deploy frontend as static site
vercel
```

**GitHub Pages:**
```bash
# Push index.html to gh-pages branch
git push origin main
```

### Deploy Backend (Node.js Hosting)

**Heroku:**
```bash
# Create Heroku app
heroku create docuconvert

# Deploy
git push heroku main

# Set environment variables
heroku config:set NODE_ENV=production
```

**AWS, Google Cloud, DigitalOcean:**
- Install Node.js on server
- Clone repository
- Run `npm install`
- Start with process manager (PM2)

**PM2 Setup (Recommended):**
```bash
npm install -g pm2

# Start server
pm2 start server.js --name "docuconvert"

# Save PM2 configuration
pm2 save

# Restart on system boot
pm2 startup
```

---

## 📊 Performance Optimization

### Frontend
- CSS animations use GPU acceleration
- Lazy loading for icons
- Minimal JavaScript dependencies
- Images optimized with CSS gradients

### Backend
- Streaming file uploads
- Efficient LibreOffice subprocess management
- Automatic file cleanup
- Configurable buffer sizes

### Caching
- Browser cache for assets
- No caching for conversion API
- LocalStorage for theme preference

---

## 🔄 Conversion Quality Settings

| Quality | Output Size | Best For |
|---------|------------|----------|
| High | ~150-300 KB | Print-ready, high-resolution |
| Medium | ~100-200 KB | General use, screen viewing |
| Low | ~50-100 KB | Email, web distribution |

---

## 📝 Customization Guide

### Change Color Scheme
Edit CSS variables in `<style>` section:
```css
:root {
    --primary: #your-color;
    --secondary: #your-color;
    --accent: #your-color;
    /* ... etc */
}
```

### Change Fonts
Replace Google Fonts import:
```html
<link href="https://fonts.googleapis.com/css2?family=YourFont:wght@400;700&display=swap" rel="stylesheet">
```

### Add New Features
- Batch conversion: Modify upload handling to accept multiple files
- Preview: Use libraries like pdf.js to show preview
- Advanced settings: Add more conversion options to conversion-options div

---

## 📞 Support & Issues

### Common Questions

**Q: Can I convert to other formats?**
A: Currently supports DOCX→PDF. Backend can be extended for more formats.

**Q: Is my data secure?**
A: Yes. Files are processed locally and not stored permanently.

**Q: Can I use this offline?**
A: Frontend demo mode works offline. Backend requires internet (for LibreOffice integration).

### Report Issues
- Check browser console: F12 → Console tab
- Review server logs: Check terminal running `npm run dev`
- Test with different files and browsers

---

## 📄 License

MIT License - Feel free to use and modify for personal or commercial projects.

---

## 🎓 Learning Resources

### Related Technologies
- [Express.js Documentation](https://expressjs.com/)
- [LibreOffice API](https://documentation.libreoffice.org/)
- [HTML5 Drag & Drop](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API)
- [CSS Grid & Flexbox](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Grid_Layout)
- [Web File API](https://developer.mozilla.org/en-US/docs/Web/API/File)

---

## 🚦 Next Steps

1. **Choose your setup** (frontend-only or with backend)
2. **Test with sample documents** (.docx files)
3. **Customize colors and fonts** to match your brand
4. **Deploy to production** when ready

---

**Enjoy converting your documents! 🎉**

For questions or feedback, feel free to extend the application or contact the development team.
