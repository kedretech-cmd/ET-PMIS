#!/bin/bash

echo ""
echo "========================================"
echo "  ET-PMIS Client-Side Application"
echo "  Membership Information System"
echo "========================================"
echo ""

echo "🚀 Starting ET-PMIS in your web browser..."
echo ""
echo "Default login credentials:"
echo "  Username: admin"
echo "  Password: admin123"
echo ""

# Get the absolute path to index.html
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INDEX_FILE="file://$SCRIPT_DIR/index.html"

# Try to open with different browsers
if command -v google-chrome &> /dev/null; then
    echo "Opening with Google Chrome..."
    google-chrome "$INDEX_FILE" &
elif command -v chromium-browser &> /dev/null; then
    echo "Opening with Chromium..."
    chromium-browser "$INDEX_FILE" &
elif command -v firefox &> /dev/null; then
    echo "Opening with Firefox..."
    firefox "$INDEX_FILE" &
elif command -v safari &> /dev/null; then
    echo "Opening with Safari..."
    safari "$INDEX_FILE" &
elif command -v xdg-open &> /dev/null; then
    echo "Opening with default browser..."
    xdg-open "$INDEX_FILE" &
elif command -v open &> /dev/null; then
    echo "Opening with default browser..."
    open "$INDEX_FILE" &
else
    echo "❌ Could not detect a web browser."
    echo "Please manually open 'index.html' in your web browser."
    echo "File location: $INDEX_FILE"
fi

echo ""
echo "✅ ET-PMIS is now running in your web browser!"
echo ""
echo "If the browser didn't open automatically,"
echo "manually open 'index.html' in your web browser."
echo ""
echo "Features:"
echo "  - Complete membership management"
echo "  - Dashboard with statistics"
echo "  - Data export capabilities"
echo "  - Ethiopian localization support"
echo "  - Offline functionality"
echo ""

# Keep script running for a moment
sleep 2