#!/usr/bin/env bash
# Exit on error
set -o errexit

echo "--- Installing Node.js dependencies ---"
npm install
cd client && npm install && npm run build
cd ..

echo "--- Installing Python dependencies ---"
pip install -r requirements.txt
