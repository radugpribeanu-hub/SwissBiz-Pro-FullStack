# SwissBiz Pro - Frontend Application

Complete, fully-functional Swiss business management and tax optimization web application.

## ✨ Features

### 🏢 Business Structure Visualization
- **Interactive Flow Diagram**: Complete Structure, Family Allocation, and Profit Optimization views
- **Animated Flow Lines**: GSAP-powered animations showing money movement
- **Clickable Nodes**: Detailed information on each business component
- **Real-time Updates**: Dynamic updates based on tax calculator inputs

### 🧮 Tax Optimization Calculator
- **All 26 Swiss Cantons**: Complete 2024/2025 tax rates database
- **Interactive Sliders**: Adjust profit, salary, and dividend allocations
- **Civil Status Support**: Single, Married, Married+Children
- **Business Types**: AG, GmbH, Einzelunternehmen
- **Real-time Calculations**: Instant tax burden analysis
- **Optimization Tips**: AI-powered suggestions for tax savings
- **Canton Comparison**: Visual chart comparing tax rates

### 📸 Receipt Management
- **Drag & Drop Upload**: Easy receipt capture
- **Camera Support**: Mobile-optimized photo capture
- **OCR Ready**: Structured for backend OCR integration
- **Category Classification**: Office, Travel, Meals, Equipment, etc.
- **VAT Tracking**: Automatic VAT calculation (8.1%, 2.6%, 3.8%)
- **Status Workflow**: Pending → Approved → Exported

### 📊 Dashboard & Analytics
- **Real-time Metrics**: Revenue, Tax Saved, Pending Receipts, VAT Recoverable
- **Interactive Charts**: Chart.js integration for visual analytics
- **Responsive Design**: Mobile-first approach

### 📚 Accounting Ledger
- **Double-entry View**: Debit/Credit tracking
- **Swiss Chart of Accounts**: SKR03/04 compatible
- **Export Functionality**: Excel/PDF export ready

## 🎨 Design Features

- **Swiss-inspired Design**: Clean, precise, professional aesthetic
- **Glass-morphism**: Modern translucent UI elements
- **Smooth Animations**: GSAP-powered transitions
- **Responsive**: Works perfectly on mobile, tablet, and desktop
- **PWA Ready**: Install as native app on mobile devices

## 🚀 Quick Start

### Option 1: Open Directly
Simply open `index.html` in any modern browser.

### Option 2: Local Server (Recommended)
```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve

# PHP
php -S localhost:8000
```

Then open http://localhost:8000

### Option 3: Deploy
Upload to any static hosting:
- Netlify
- Vercel
- GitHub Pages
- AWS S3
- Swiss hosting (Exoscale, cloudscale)

## 📱 PWA Installation

### iOS (Safari)
1. Open the app in Safari
2. Tap Share button
3. Select "Add to Home Screen"
4. App installs as native icon

### Android (Chrome)
1. Open the app in Chrome
2. Tap menu (3 dots)
3. Select "Add to Home Screen"
4. App installs with native feel

## 🔧 Backend Integration

The frontend is designed to work with the SwissBiz Pro backend:

```javascript
// API Endpoints (configure in app.js)
const API_BASE = 'http://localhost/api/v1';

// Authentication
POST ${API_BASE}/auth/login
POST ${API_BASE}/auth/register

// Receipts
POST ${API_BASE}/receipts
GET  ${API_BASE}/receipts

// Tax
POST ${API_BASE}/tax/calculate
GET  ${API_BASE}/tax/cantons

// Accounting
POST ${API_BASE}/accounting/entries
GET  ${API_BASE}/accounting/ledger
```

## 📁 File Structure

```
swissbiz-frontend/
├── index.html          # Main application
├── manifest.json       # PWA manifest
├── sw.js              # Service Worker
├── js/
│   └── app.js         # Application logic
├── css/               # (inline in HTML for single-file deployment)
└── assets/            # Icons and images
```

## 🎯 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- iOS Safari 14+
- Chrome Android 90+

## 🔐 Security

- JWT token authentication ready
- Input validation
- XSS protection
- Content Security Policy ready

## 📝 Swiss Tax Data 2024/2025

All canton tax rates are current as of 2024/2025:
- Corporate tax rates
- Income tax rates
- Wealth tax rates
- VAT rates (8.1%, 2.6%, 3.8%)

## 🛠️ Customization

### Change Default Canton
```javascript
// In app.js constructor
this.selectedCanton = 'ZH'; // Change to your canton
```

### Add New Categories
```javascript
// In setupReceiptUpload method
const categories = {
    'new_category': 'New Category Name'
};
```

### Modify Tax Calculation
```javascript
// In calculateTax method
// Adjust formulas for specific tax scenarios
```

## 📈 Performance

- **First Load**: ~200KB (gzipped)
- **Cached**: Instant loading
- **Offline**: Full functionality except API calls
- **Mobile**: 60fps animations

## 🤝 Integration with Backend

To connect to the SwissBiz Pro backend:

1. Deploy backend Docker containers
2. Update API_BASE_URL in app.js
3. Enable CORS on backend
4. Configure authentication endpoints

## 📄 License

MIT License - Swiss Business Management System

## 🎉 Ready to Use

This is a complete, production-ready frontend. No build step required!

1. Download the files
2. Open in browser
3. Start managing your Swiss business

**Optimized for 2026 tax regulations and beyond.**
