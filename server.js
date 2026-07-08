import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());

// Load DB
let productsDB = [];
let marketsDB = [];
let categoriesDB = [
  { id: '1', title: 'Oziq-ovqat', icon: '🍞' },
  { id: '2', title: 'Ichimliklar', icon: '🥤' },
  { id: '3', title: 'Shirinliklar', icon: '🍫' },
  { id: '4', title: 'Maishiy kimyo', icon: '🧼' },
];
let storiesDB = [
  { id: 1, title: 'AKSIYA', image: 'https://imageproxy.wolt.com/assets/673dd30dfb6ca60cbd8e29ea?w=1200' },
  { id: 2, title: 'Yangi', image: 'https://imageproxy.wolt.com/assets/673dd30dfb6ca60cbd8e29ea?w=1200' },
  { id: 3, title: 'Kattalik uchun', image: 'https://imageproxy.wolt.com/assets/673dd30dfb6ca60cbd8e29ea?w=1200' },
];

try {
  const dataPath = path.join(__dirname, 'data.json');
  const rawData = fs.readFileSync(dataPath);
  productsDB = JSON.parse(rawData).data || [];
  
  // Extract unique markets from products
  const uniqueMarketsMap = new Map();
  productsDB.forEach(p => {
    if (p.market && !uniqueMarketsMap.has(p.market.id)) {
      uniqueMarketsMap.set(p.market.id, p.market);
    }
  });
  marketsDB = Array.from(uniqueMarketsMap.values());
} catch (error) {
  console.error('Failed to load DB', error);
}

// 1. GET /api/markets
app.get('/api/markets', (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const page = parseInt(req.query.page) || 1;
  const start = (page - 1) * limit;
  const end = page * limit;
  
  setTimeout(() => res.json({
    data: marketsDB.slice(start, end),
    total: marketsDB.length,
    page,
    totalPages: Math.ceil(marketsDB.length / limit)
  }), 300);
});

// 2. GET /api/markets/:id/branches
app.get('/api/markets/:id/branches', (req, res) => {
  res.json({ data: [{ id: 'b1', name: 'Asosiy filial', address: 'Toshkent shahar' }] });
});

// 3. GET /api/market-categories
app.get('/api/market-categories', (req, res) => {
  res.json({ data: categoriesDB });
});

// 4. GET /api/products
app.get('/api/products', (req, res) => {
  const limit = parseInt(req.query.limit) || 12;
  const page = parseInt(req.query.page) || 1;
  const market_id = req.query.market_id;
  const q = req.query.q?.toLowerCase();
  
  let filtered = [...productsDB];
  
  if (market_id) {
    filtered = filtered.filter(p => p.market?.id === market_id);
  }
  
  if (q) {
    filtered = filtered.filter(p => p.title.toLowerCase().includes(q));
  }
  
  const start = (page - 1) * limit;
  const end = page * limit;
  
  setTimeout(() => res.json({
    data: filtered.slice(start, end),
    total: filtered.length,
    page,
    totalPages: Math.ceil(filtered.length / limit)
  }), 300);
});

// 5. GET /api/products/:id
app.get('/api/products/:id', (req, res) => {
  const product = productsDB.find(p => p.id === req.params.id);
  setTimeout(() => {
    if (product) res.json(product);
    else res.status(404).json({ error: 'Product not found' });
  }, 300);
});

// 6. GET /api/search/suggestions
app.get('/api/search/suggestions', (req, res) => {
  const q = req.query.q?.toLowerCase();
  const limit = parseInt(req.query.limit) || 8;
  
  if (!q) return res.json({ data: [] });
  
  const suggestions = productsDB
    .filter(p => p.title.toLowerCase().includes(q))
    .slice(0, limit)
    .map(p => ({ id: p.id, title: p.title }));
    
  res.json({ data: suggestions });
});

// 7. GET /api/stories
app.get('/api/stories', (req, res) => {
  res.json({ data: storiesDB });
});

app.listen(port, () => {
  console.log(`Mock Backend server running on http://localhost:${port}`);
});
