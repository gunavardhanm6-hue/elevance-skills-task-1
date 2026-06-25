// Mock Products Database
const products = [
  { id: 'p1', name: 'Quantum Laptop', price: '$1,999', icon: '💻' },
  { id: 'p2', name: 'Neural Headphones', price: '$299', icon: '🎧' },
  { id: 'p3', name: 'Holo Watch', price: '$399', icon: '⌚' },
  { id: 'p4', name: 'Aero Drone', price: '$899', icon: '🛸' },
  { id: 'p5', name: 'Synth Keyboard', price: '$149', icon: '⌨️' },
  { id: 'p6', name: 'Optic Mouse', price: '$89', icon: '🖱️' },
  { id: 'p7', name: 'Nova Display', price: '$699', icon: '🖥️' },
  { id: 'p8', name: 'Pulse Speaker', price: '$199', icon: '🔊' },
];

// State
let currentUser = null; // null = anonymous
const API_BASE = 'http://localhost:3000/api';

// DOM Elements
const productGrid = document.getElementById('product-grid');
const recentlyViewedGrid = document.getElementById('recently-viewed-grid');
const emptyHistory = document.getElementById('empty-history');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const userStatus = document.getElementById('user-status');

// Create Toast Container
const toastContainer = document.createElement('div');
toastContainer.className = 'toast-container';
document.body.appendChild(toastContainer);

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toastContainer.appendChild(toast);
  
  // Trigger animation
  setTimeout(() => toast.classList.add('show'), 10);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// Initialize the app
function init() {
  renderProducts();
  loadLocalHistory();
  renderHistory();
}

// Render available products
function renderProducts() {
  productGrid.innerHTML = '';
  products.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-icon">${product.icon}</div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <span class="product-price">${product.price}</span>
      </div>
    `;
    card.addEventListener('click', () => viewProduct(product));
    productGrid.appendChild(card);
  });
}

// Core Logic: View a Product
async function viewProduct(product) {
  showToast(`Viewed ${product.name}`);
  
  const viewEvent = {
    productId: product.id,
    name: product.name,
    price: product.price,
    icon: product.icon,
    timestamp: Date.now()
  };

  // 1. Update local storage immediately for fast access
  let localHistory = getLocalHistory();
  localHistory = mergeHistories(localHistory, [viewEvent]);
  saveLocalHistory(localHistory);
  renderHistory();

  // 2. If logged in, sync with server
  if (currentUser) {
    await syncWithServer();
  }
}

// Merge logic (runs locally to merge local arrays, mirrors server logic)
function mergeHistories(historyA, historyB) {
  const combined = [...historyA, ...historyB];
  
  // Sort by timestamp descending
  combined.sort((a, b) => b.timestamp - a.timestamp);
  
  // Remove duplicates, keep most recent
  const uniqueItems = [];
  const seenIds = new Set();
  
  for (const item of combined) {
    if (!seenIds.has(item.productId)) {
      seenIds.add(item.productId);
      uniqueItems.push(item);
    }
  }
  
  // Max 20 items
  return uniqueItems.slice(0, 20);
}

// Local Storage helpers
function getLocalHistory() {
  try {
    const data = localStorage.getItem('recent_views');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveLocalHistory(history) {
  localStorage.setItem('recent_views', JSON.stringify(history));
}

function loadLocalHistory() {
  // Just ensures validity
  const history = getLocalHistory();
  if (!Array.isArray(history)) saveLocalHistory([]);
}

// Render Recently Viewed
function renderHistory() {
  const history = getLocalHistory();
  
  if (history.length === 0) {
    recentlyViewedGrid.innerHTML = '';
    emptyHistory.classList.remove('hidden');
    return;
  }
  
  emptyHistory.classList.add('hidden');
  recentlyViewedGrid.innerHTML = '';
  
  history.forEach(item => {
    const date = new Date(item.timestamp);
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-icon" style="height: 100px; font-size: 2rem;">${item.icon}</div>
      <div class="product-info">
        <h3>${item.name}</h3>
        <span class="product-price">${item.price || ''}</span>
        <span class="product-time">Viewed at: ${timeStr}</span>
      </div>
    `;
    recentlyViewedGrid.appendChild(card);
  });
}

// Authentication Logic
loginBtn.addEventListener('click', async () => {
  // Simulate login
  currentUser = 'user_123';
  
  userStatus.textContent = 'Logged In (user_123)';
  userStatus.classList.remove('offline');
  userStatus.classList.add('online');
  
  loginBtn.classList.add('hidden');
  logoutBtn.classList.remove('hidden');
  
  showToast('Logged in successfully! Syncing data...');
  
  // Sync anonymous local history with server history
  await syncWithServer();
});

logoutBtn.addEventListener('click', () => {
  currentUser = null;
  
  userStatus.textContent = 'Anonymous';
  userStatus.classList.remove('online');
  userStatus.classList.add('offline');
  
  logoutBtn.classList.add('hidden');
  loginBtn.classList.remove('hidden');
  
  // Clear local history on logout for privacy, or keep it. 
  // Let's clear it to show clear transition.
  saveLocalHistory([]);
  renderHistory();
  
  showToast('Logged out.');
});

// Sync local history with server
async function syncWithServer() {
  if (!currentUser) return;
  
  const localHistory = getLocalHistory();
  
  try {
    const response = await fetch(`${API_BASE}/history/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId: currentUser,
        clientHistory: localHistory
      })
    });
    
    if (response.ok) {
      const mergedHistory = await response.json();
      // Update local storage with the server's merged truth
      saveLocalHistory(mergedHistory);
      renderHistory();
    }
  } catch (error) {
    console.error('Sync failed:', error);
    showToast('Sync failed. Will retry later.');
  }
}

// Start app
init();
