# 🔌 DocuConvert API Documentation

Complete REST API reference for DocuConvert backend server.

## 📋 Table of Contents
- [Base URL](#base-url)
- [Authentication](#authentication)
- [Endpoints](#endpoints)
  - [Health Check](#health-check)
  - [Convert Document](#convert-document)
  - [Download PDF](#download-pdf)
  - [File Status](#file-status)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Examples](#examples)

---

## Base URL

```
http://localhost:3000/api
```

In production, replace with your server URL:
```
https://docuconvert.example.com/api
```

---

## Authentication

Currently, the API does **not** require authentication. However, CORS is enabled to prevent unauthorized cross-domain requests.

For production deployments, consider adding:
- API key validation
- JWT tokens
- OAuth 2.0 integration

---

## Endpoints

### 1. Health Check

Check if the API server is running and healthy.

#### Request
```http
GET /health
```

#### Response (Success - 200)
```json
{
  "status": "ok",
  "message": "DocuConvert API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### cURL Example
```bash
curl http://localhost:3000/api/health
```

#### JavaScript Example
```javascript
const response = await fetch('http://localhost:3000/api/health');
const data = await response.json();
console.log(data);
```

---

### 2. Convert Document

Convert a DOCX file to PDF.

#### Request
```http
POST /convert
Content-Type: multipart/form-data
```

#### Parameters

**Form Data (required):**
- `file` (File) - The DOCX or DOC file to convert
  - Max size: 50MB
  - Accepted types: .docx, .doc

**Query Parameters (optional):**
- `quality` (string) - Output quality level
  - Values: `high`, `medium`, `low`
  - Default: `medium`
  - `high`: ~150-300 KB (best for printing)
  - `medium`: ~100-200 KB (general use)
  - `low`: ~50-100 KB (web/email)

- `format` (string) - Page format
  - Values: `A4`, `letter`, `legal`
  - Default: `A4`

#### Response (Success - 200)
```json
{
  "success": true,
  "message": "Conversion successful",
  "data": {
    "filename": "document.pdf",
    "size": "245.67 KB",
    "url": "/api/download/document-abc123def456.pdf",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Response (Error - 400/413/500)
```json
{
  "success": false,
  "message": "File is too large. Maximum size is 50MB."
}
```

#### cURL Example
```bash
# Basic conversion
curl -X POST http://localhost:3000/api/convert \
  -F "file=@document.docx"

# With quality and format options
curl -X POST http://localhost:3000/api/convert \
  -F "file=@document.docx" \
  -F "quality=high" \
  -F "format=letter"
```

#### JavaScript Example
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);
formData.append('quality', 'high');
formData.append('format', 'A4');

const response = await fetch('http://localhost:3000/api/convert', {
  method: 'POST',
  body: formData
});

const result = await response.json();
if (result.success) {
  console.log('Conversion successful:', result.data.url);
  // Download the file
  window.location.href = result.data.url;
}
```

#### Python Example
```python
import requests

files = {'file': open('document.docx', 'rb')}
data = {'quality': 'high', 'format': 'A4'}

response = requests.post(
    'http://localhost:3000/api/convert',
    files=files,
    data=data
)

result = response.json()
if result['success']:
    print(f"PDF URL: {result['data']['url']}")
```

---

### 3. Download PDF

Download a converted PDF file.

#### Request
```http
GET /download/:filename
```

#### Parameters
- `filename` (string, URL parameter) - Name of the PDF file returned from conversion

#### Response
- **Success (200):** Binary PDF file with appropriate headers
- **Error (404):** File not found
- **Error (403):** Access denied (attempted directory traversal)

#### Response Headers
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="document.pdf"
Content-Length: 251234
```

#### cURL Example
```bash
# Download PDF to file
curl http://localhost:3000/api/download/document-abc123def456.pdf \
  -o downloaded-document.pdf
```

#### JavaScript Example
```javascript
// Open download in new tab
window.open('http://localhost:3000/api/download/document-abc123def456.pdf');

// Or trigger download
const link = document.createElement('a');
link.href = 'http://localhost:3000/api/download/document-abc123def456.pdf';
link.download = 'document.pdf';
link.click();
```

---

### 4. File Status

Check the status of a converted PDF file.

#### Request
```http
GET /status/:filename
```

#### Parameters
- `filename` (string, URL parameter) - Name of the PDF file

#### Response (File Exists - 200)
```json
{
  "exists": true,
  "size": 251234,
  "created": "2024-01-15T10:30:00.000Z",
  "modified": "2024-01-15T10:30:00.000Z"
}
```

#### Response (File Not Found - 200)
```json
{
  "exists": false,
  "message": "File not found"
}
```

#### cURL Example
```bash
curl http://localhost:3000/api/status/document-abc123def456.pdf
```

#### JavaScript Example
```javascript
const response = await fetch(
  'http://localhost:3000/api/status/document-abc123def456.pdf'
);
const status = await response.json();
console.log(status);
```

---

## Error Handling

### Error Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Successful request |
| 400 | Bad Request | Invalid file type |
| 403 | Forbidden | Path traversal attempt |
| 404 | Not Found | File doesn't exist |
| 413 | Payload Too Large | File exceeds 50MB |
| 500 | Internal Error | Server error |

### Standard Error Response
```json
{
  "success": false,
  "message": "Error description here"
}
```

### Common Error Messages

**Invalid File Type:**
```json
{
  "success": false,
  "message": "Only .docx and .doc files are allowed"
}
```

**File Too Large:**
```json
{
  "success": false,
  "message": "File is too large. Maximum size is 50MB."
}
```

**LibreOffice Not Installed:**
```json
{
  "success": false,
  "message": "LibreOffice is not installed. Please install it..."
}
```

**No File Uploaded:**
```json
{
  "success": false,
  "message": "No file uploaded"
}
```

---

## Rate Limiting

Currently, there is **no rate limiting** implemented. For production:

1. **Enable rate limiting:**
```bash
npm install express-rate-limit
```

2. **Add to server.js:**
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/convert', limiter);
```

---

## Examples

### Complete Conversion Workflow

#### 1. Check API Health
```javascript
async function checkApiHealth() {
  const response = await fetch('http://localhost:3000/api/health');
  return response.ok;
}
```

#### 2. Upload and Convert
```javascript
async function convertDocument(file, quality = 'medium', format = 'A4') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('quality', quality);
  formData.append('format', format);

  const response = await fetch('http://localhost:3000/api/convert', {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}
```

#### 3. Download PDF
```javascript
async function downloadPdf(filename) {
  const url = `http://localhost:3000/api/download/${filename}`;
  window.open(url);
}
```

#### 4. Complete Example
```javascript
async function convertAndDownload(file) {
  try {
    // Step 1: Check health
    const health = await checkApiHealth();
    if (!health) {
      console.error('API is not available');
      return;
    }

    // Step 2: Convert
    console.log('Converting...');
    const result = await convertDocument(file, 'high', 'A4');
    
    if (!result.success) {
      console.error('Conversion failed:', result.message);
      return;
    }

    console.log('Conversion successful!');
    console.log('PDF size:', result.data.size);
    console.log('Download URL:', result.data.url);

    // Step 3: Download
    await downloadPdf(result.data.filename);

  } catch (error) {
    console.error('Error:', error);
  }
}

// Usage
const fileInput = document.getElementById('fileInput');
fileInput.addEventListener('change', (e) => {
  convertAndDownload(e.target.files[0]);
});
```

---

## Integration Examples

### React Component
```jsx
import React, { useState } from 'react';

export default function Converter() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleConvert = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:3000/api/convert', {
        method: 'POST',
        body: formData
      });
      const result = await response.json();
      
      if (result.success) {
        window.open(result.data.url);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleConvert}>
      <input 
        type="file" 
        onChange={(e) => setFile(e.target.files[0])}
      />
      <button disabled={loading}>
        {loading ? 'Converting...' : 'Convert'}
      </button>
    </form>
  );
}
```

### Vue Component
```vue
<template>
  <div>
    <input 
      type="file" 
      @change="file = $event.target.files[0]"
    />
    <button @click="convert" :disabled="loading">
      {{ loading ? 'Converting...' : 'Convert' }}
    </button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      file: null,
      loading: false
    };
  },
  methods: {
    async convert() {
      if (!this.file) return;
      
      this.loading = true;
      const formData = new FormData();
      formData.append('file', this.file);

      try {
        const response = await fetch('http://localhost:3000/api/convert', {
          method: 'POST',
          body: formData
        });
        const result = await response.json();
        
        if (result.success) {
          window.open(result.data.url);
        }
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>
```

---

## Support & Debugging

### Enable Logging
Add to `server.js`:
```javascript
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});
```

### Test Endpoints with Postman
1. Import API collection
2. Set environment variables for URLs
3. Run requests individually or in sequence

### Monitor Server Health
```bash
# Watch server logs
tail -f server.log

# Check port availability
lsof -i :3000

# Monitor LibreOffice processes
ps aux | grep soffice
```

---

**Last Updated:** January 2024
**API Version:** 1.0
