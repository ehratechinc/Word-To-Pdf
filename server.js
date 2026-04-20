/**
 * DocuConvert Backend Server
 * Express.js + LibreOffice for real DOCX to PDF conversion
 * 
 * Installation:
 * npm install express cors multer libreoffice-convert dotenv
 * 
 * Also install LibreOffice on your system:
 * - Ubuntu/Debian: sudo apt-get install libreoffice
 * - macOS: brew install libreoffice
 * - Windows: Download from https://www.libreoffice.org/
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const { promisify } = require('util');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const execAsync = promisify(exec);
const unlinkAsync = promisify(fs.unlink);

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());

// File upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedMimes = [
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/msword'
        ];
        
        if (allowedMimes.includes(file.mimetype) || file.originalname.endsWith('.docx') || file.originalname.endsWith('.doc')) {
            cb(null, true);
        } else {
            cb(new Error('Only .docx and .doc files are allowed'));
        }
    }
});

// ===== ROUTES =====

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'DocuConvert API is running',
        timestamp: new Date().toISOString()
    });
});

/**
 * Convert DOCX to PDF
 * POST /api/convert
 * 
 * Request:
 * - file: multipart file upload
 * - quality: 'high', 'medium', 'low' (optional, default: 'medium')
 * - format: 'A4', 'letter', 'legal' (optional, default: 'A4')
 * 
 * Response:
 * - success: boolean
 * - message: string
 * - data: { filename, size, url }
 */
app.post('/api/convert', upload.single('file'), async (req, res) => {
    try {
        // Validate file upload
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const inputFile = req.file.path;
        const outputFile = path.join(
            path.dirname(inputFile),
            path.basename(inputFile, path.extname(inputFile)) + '.pdf'
        );

        const quality = req.body.quality || 'medium';
        const format = req.body.format || 'A4';

        // Log conversion request
        console.log(`[${new Date().toISOString()}] Converting: ${req.file.originalname}`);

        // Convert using LibreOffice
        await convertDocxToPdf(inputFile, outputFile, quality, format);

        // Check if PDF was created
        if (!fs.existsSync(outputFile)) {
            throw new Error('PDF conversion failed - output file not created');
        }

        // Get file size
        const stats = fs.statSync(outputFile);
        const fileSizeKB = (stats.size / 1024).toFixed(2);

        // Generate download URL
        const downloadUrl = `/api/download/${path.basename(outputFile)}`;

        // Clean up input file
        await unlinkAsync(inputFile);

        res.json({
            success: true,
            message: 'Conversion successful',
            data: {
                filename: path.basename(outputFile),
                size: fileSizeKB + ' KB',
                url: downloadUrl,
                timestamp: new Date().toISOString()
            }
        });

        console.log(`✓ Conversion successful: ${req.file.originalname} → ${path.basename(outputFile)} (${fileSizeKB} KB)`);

    } catch (error) {
        console.error('Conversion error:', error);
        
        // Clean up uploaded file on error
        if (req.file && fs.existsSync(req.file.path)) {
            try {
                await unlinkAsync(req.file.path);
            } catch (e) {
                console.error('Failed to delete upload file:', e);
            }
        }

        res.status(500).json({
            success: false,
            message: 'Conversion failed: ' + error.message
        });
    }
});

/**
 * Download converted PDF
 * GET /api/download/:filename
 */
app.get('/api/download/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        const filepath = path.join(__dirname, 'uploads', filename);

        // Security: prevent directory traversal
        if (!filepath.startsWith(path.join(__dirname, 'uploads'))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Check file exists
        if (!fs.existsSync(filepath)) {
            return res.status(404).json({ error: 'File not found' });
        }

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

        // Stream file
        const fileStream = fs.createReadStream(filepath);
        fileStream.pipe(res);

        // Delete file after download (optional)
        fileStream.on('end', () => {
            setTimeout(() => {
                fs.unlink(filepath, (err) => {
                    if (err) console.error('Failed to delete file:', err);
                });
            }, 1000);
        });

    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({
            success: false,
            message: 'Download failed: ' + error.message
        });
    }
});

/**
 * Get conversion status
 * GET /api/status/:filename
 */
app.get('/api/status/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        const filepath = path.join(__dirname, 'uploads', filename);

        if (fs.existsSync(filepath)) {
            const stats = fs.statSync(filepath);
            res.json({
                exists: true,
                size: stats.size,
                created: stats.birthtime,
                modified: stats.mtime
            });
        } else {
            res.json({
                exists: false,
                message: 'File not found'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Status check failed: ' + error.message
        });
    }
});

// ===== HELPER FUNCTIONS =====

/**
 * Convert DOCX to PDF using LibreOffice
 * @param {string} inputFile - Path to input DOCX file
 * @param {string} outputFile - Path to output PDF file
 * @param {string} quality - Conversion quality: 'high', 'medium', 'low'
 * @param {string} format - Page format: 'A4', 'letter', 'legal'
 */
async function convertDocxToPdf(inputFile, outputFile, quality = 'medium', format = 'A4') {
    // LibreOffice conversion command
    const outputDir = path.dirname(outputFile);
    
    const qualitySettings = {
        high: '--outdir="{0}" --convert-to pdf:writer_pdf_Export',
        medium: '--outdir="{0}" --convert-to pdf',
        low: '--outdir="{0}" --convert-to pdf:writer_pdf_Export,-o lossless=false'
    };

    const formatSettings = {
        A4: '-P --printer-name="Print to File (PDF)" -o PageFormat=A4',
        letter: '-P --printer-name="Print to File (PDF)" -o PageFormat=letter',
        legal: '-P --printer-name="Print to File (PDF)" -o PageFormat=legal'
    };

    // Construct LibreOffice command
    const command = `soffice --headless --norestore --convert-to pdf --outdir="${outputDir}" "${inputFile}"`;

    try {
        const { stdout, stderr } = await execAsync(command, {
            timeout: 60000, // 60 second timeout
            maxBuffer: 1024 * 1024 * 10 // 10MB buffer
        });

        if (stderr && stderr.includes('Error')) {
            throw new Error(stderr);
        }

        // Wait for file to be fully written
        await new Promise(resolve => setTimeout(resolve, 500));

        return true;

    } catch (error) {
        // If LibreOffice is not available, provide helpful error message
        if (error.message.includes('ENOENT') || error.message.includes('soffice')) {
            throw new Error('LibreOffice is not installed. Please install it:\n' +
                'Ubuntu/Debian: sudo apt-get install libreoffice\n' +
                'macOS: brew install libreoffice\n' +
                'Windows: Download from https://www.libreoffice.org/');
        }
        throw error;
    }
}

// ===== ERROR HANDLING =====

// Multer error handling
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'FILE_TOO_LARGE') {
            return res.status(413).json({
                success: false,
                message: 'File is too large. Maximum size is 50MB.'
            });
        }
        return res.status(400).json({
            success: false,
            message: 'File upload error: ' + error.message
        });
    }

    if (error.message === 'Only .docx and .doc files are allowed') {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    next(error);
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(500).json({
        success: false,
        message: 'Internal server error: ' + error.message
    });
});

// ===== 404 HANDLER =====
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// ===== START SERVER =====
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`DocuConvert API Server`);
    console.log(`${'='.repeat(50)}`);
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(`${'='.repeat(50)}\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    process.exit(0);
});

module.exports = app;
