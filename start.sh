#!/usr/bin/env bash
echo "================================================================"
echo "       A2Z Mobile Skardu - Starting Local Web Application"
echo "================================================================"
echo ""

if [ ! -d "node_modules" ]; then
  echo "[1/2] Installing dependencies..."
  npm install --legacy-peer-deps
fi

echo "[2/2] Launching development server on http://localhost:3000..."
npm run dev
