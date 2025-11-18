#!/bin/bash
# Volume Agent WebApp Startup Script
# Made by Moon Dev

echo "=================================================="
echo "🚀 Starting Volume Agent WebApp"
echo "=================================================="
echo ""

# Activate conda environment
echo "📦 Activating conda environment..."
source ~/miniconda3/etc/profile.d/conda.sh
conda activate tflow

# Navigate to webapp directory
cd "$(dirname "$0")"

# Check if requirements are installed
echo "🔍 Checking dependencies..."
python -c "import flask, flask_cors" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "❌ Missing dependencies. Installing..."
    pip install -r requirements.txt
fi

# Start the webapp
echo ""
echo "=================================================="
echo "🌐 Starting Flask server..."
echo "=================================================="
echo "📊 Access the webapp at: http://localhost:5000"
echo "🛑 Press CTRL+C to stop"
echo "=================================================="
echo ""

python app.py
