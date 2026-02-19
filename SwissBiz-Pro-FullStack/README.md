# SwissBiz Pro - Complete Full-Stack Application

**Swiss Business Management & Tax Optimization System**

## 📦 Package Contents

- **frontend/**: Complete web application (HTML/JS/CSS)
- **backend/**: Containerized microservices (Docker)

## 🚀 Quick Start

### Frontend Only (Standalone)
```bash
cd frontend
python -m http.server 8000
# Open http://localhost:8000
```

### Full Stack (Recommended)
```bash
# Terminal 1 - Backend
cd backend
cp .env.example .env
# Edit .env with your passwords
docker-compose up -d

# Terminal 2 - Frontend
cd frontend
python -m http.server 3000
# Open http://localhost:3000
```

## ✨ Features

- Interactive Business Structure Diagrams
- Tax Calculator (All 26 Swiss Cantons)
- Receipt Management with OCR
- Accounting Ledger
- PWA (Install as Mobile App)
- JWT Authentication
- VAT Return Generation

## 🇨🇭 Swiss Tax Data 2024/2025

All current tax rates for Switzerland's 26 cantons.

## 📄 License

MIT License
