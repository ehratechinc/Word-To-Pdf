#!/bin/bash

# DocuConvert - Quick Start Setup Script
# For Linux and macOS

echo "================================"
echo "  DocuConvert Setup Script"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node.js installation
echo -e "${BLUE}[1/4] Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js not found. Please install Node.js v14.0.0 or higher${NC}"
    echo "  Visit: https://nodejs.org"
    exit 1
fi
NODE_VERSION=$(node -v)
echo -e "${GREEN}✓ Node.js installed: $NODE_VERSION${NC}"

# Check npm installation
echo -e "${BLUE}[2/4] Checking npm installation...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm not found. Please install npm${NC}"
    exit 1
fi
NPM_VERSION=$(npm -v)
echo -e "${GREEN}✓ npm installed: $NPM_VERSION${NC}"

# Check LibreOffice installation (optional but recommended)
echo -e "${BLUE}[3/4] Checking LibreOffice installation...${NC}"
if command -v soffice &> /dev/null; then
    LIBRE_VERSION=$(soffice --version)
    echo -e "${GREEN}✓ LibreOffice installed: $LIBRE_VERSION${NC}"
else
    echo -e "${YELLOW}⚠ LibreOffice not found${NC}"
    echo "  For full functionality, install LibreOffice:"
    echo "  Ubuntu/Debian: sudo apt-get install libreoffice"
    echo "  macOS: brew install libreoffice"
fi

# Install dependencies
echo -e "${BLUE}[4/4] Installing npm dependencies...${NC}"
npm install

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✓ Installation successful!${NC}"
    echo ""
    echo "================================"
    echo "  Next Steps"
    echo "================================"
    echo ""
    echo -e "${BLUE}1. Start the backend server:${NC}"
    echo "   npm run dev"
    echo ""
    echo -e "${BLUE}2. Open frontend in another terminal:${NC}"
    echo "   python -m http.server 8000"
    echo "   # or use: npx http-server"
    echo ""
    echo -e "${BLUE}3. Visit in your browser:${NC}"
    echo "   http://localhost:8000/index-with-backend.html"
    echo ""
    echo -e "${YELLOW}Note: Make sure LibreOffice is installed for real conversions!${NC}"
    echo ""
else
    echo -e "${RED}✗ Installation failed. Please check the error above.${NC}"
    exit 1
fi
