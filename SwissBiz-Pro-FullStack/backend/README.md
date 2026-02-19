# SwissBiz Pro - Containerized Backend

Complete microservices backend for Swiss business management, tax optimization, and accounting.

## 🏗️ Architecture

### Microservices
- **Auth Service**: JWT authentication, user management
- **Receipt Service**: Upload, storage, OCR processing
- **OCR Worker**: Tesseract.js background processing
- **Accounting Service**: Double-entry bookkeeping
- **Tax Service**: Swiss canton tax calculations, VAT returns

### Infrastructure
- **PostgreSQL**: User, accounting, tax data
- **MongoDB**: Receipt metadata and OCR results
- **Redis**: Session caching and token blacklist
- **RabbitMQ**: Async OCR job queue
- **MinIO**: S3-compatible object storage for receipts
- **Nginx**: API Gateway and load balancing

## 🚀 Quick Start

### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+
- 4GB RAM minimum

### 1. Clone and Configure
```bash
cd swissbiz-backend
cp .env.example .env
# Edit .env with your secure passwords
```

### 2. Start Services
```bash
docker-compose up -d
```

### 3. Verify Health
```bash
curl http://localhost/api/v1/auth/health
curl http://localhost/api/v1/receipts/health
curl http://localhost/api/v1/accounting/health
curl http://localhost/api/v1/tax/health
```

### 4. Access Services
- API Gateway: http://localhost
- RabbitMQ Management: http://localhost:15672 (admin/password)
- MinIO Console: http://localhost:9001

## 📊 API Endpoints

### Authentication
```bash
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/me
```

### Receipts
```bash
POST /api/v1/receipts              # Upload receipt
GET  /api/v1/receipts              # List receipts
GET  /api/v1/receipts/:id          # Get receipt details
```

### Accounting
```bash
POST /api/v1/accounting/entries    # Create journal entry
GET  /api/v1/accounting/ledger     # View ledger
GET  /api/v1/accounting/export     # Export Excel
```

### Tax
```bash
POST /api/v1/tax/calculate         # Calculate tax optimization
GET  /api/v1/tax/cantons           # List all cantons
POST /api/v1/tax/vat-return        # Generate VAT PDF
```

## 🧮 Swiss Tax Features

### Canton Tax Rates 2024/2025
- **Zug**: 11.85% corporate, 22.5% income
- **Schwyz**: 13.19% corporate, 22.6% income
- **Nidwalden**: 11.97% corporate, 23.8% income
- **Zurich**: 19.61% corporate, 39.8% income
- **Geneva**: 14.00% corporate, 45.0% income

### VAT Rates
- Standard: 8.1%
- Reduced: 2.6%
- Accommodation: 3.8%

## 🔐 Security

- JWT authentication with refresh tokens
- Redis token blacklist for logout
- Rate limiting (100 req/15min per IP)
- Helmet.js security headers
- PostgreSQL prepared statements

## 📁 Project Structure
```
swissbiz-backend/
├── docker-compose.yml
├── .env.example
├── nginx/
│   └── nginx.conf
├── services/
│   ├── auth-service/
│   ├── receipt-service/
│   ├── ocr-worker/
│   ├── accounting-service/
│   └── tax-service/
└── databases/
    ├── auth_init.sql
    ├── accounting_init.sql
    └── tax_init.sql
```

## 🛠️ Development

### View Logs
```bash
docker-compose logs -f [service-name]
```

### Scale OCR Workers
```bash
docker-compose up -d --scale ocr-worker=3
```

### Database Migrations
```bash
docker-compose exec postgres-auth psql -U auth_user -d auth_db -f /databases/auth_init.sql
```

## 📈 Production Deployment

### Docker Swarm
```bash
docker stack deploy -c docker-compose.yml swissbiz
```

### Environment Variables
All sensitive data in `.env`:
- Database passwords
- JWT secret
- MinIO credentials
- API keys

## 📋 Maintenance

### Backup
```bash
# PostgreSQL
docker-compose exec postgres-auth pg_dump -U auth_user auth_db > backup.sql

# MongoDB
docker-compose exec mongodb mongodump --out /backup
```

### Updates
```bash
docker-compose pull
docker-compose up -d
```

## 📝 License
MIT License - Swiss Business Management System

## 🤝 Support
For issues and feature requests, please create an issue in the repository.
