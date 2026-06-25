require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Mock Database for Users' Histories
// Format: userId -> [ { productId, timestamp, productName } ]
const userHistories = new Map();

// Helper to merge histories
function mergeHistories(serverHistory, clientHistory) {
  const combined = [...serverHistory, ...clientHistory];
  
  // Sort by timestamp descending (newest first)
  combined.sort((a, b) => b.timestamp - a.timestamp);
  
  // Remove duplicates, keeping the newest occurrence
  const uniqueItems = [];
  const seenProductIds = new Set();
  
  for (const item of combined) {
    if (!seenProductIds.has(item.productId)) {
      seenProductIds.add(item.productId);
      uniqueItems.push(item);
    }
  }
  
  // Maintain a maximum of 20 items per user
  return uniqueItems.slice(0, 20);
}

// Basic Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// API: Get User History
app.get('/api/history/:userId', (req, res) => {
  const userId = req.params.userId;
  const history = userHistories.get(userId) || [];
  res.status(200).json(history);
});

// API: Sync User History (Merging local and server)
app.post('/api/history/sync', (req, res) => {
  const { userId, clientHistory } = req.body;
  
  if (!userId || !Array.isArray(clientHistory)) {
    return res.status(400).json({ error: 'Invalid payload' });
  }

  const serverHistory = userHistories.get(userId) || [];
  const mergedHistory = mergeHistories(serverHistory, clientHistory);
  
  // Update server state
  userHistories.set(userId, mergedHistory);
  
  res.status(200).json(mergedHistory);
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
