#!/bin/bash
# Simple script to run the FastAPI backend

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

echo "Starting FastAPI backend server..."
echo "Backend will be available at: http://127.0.0.1:8010"
echo "API docs available at: http://127.0.0.1:8010/docs"

# Use python -m uvicorn to ensure we use the correct Python environment
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8010

