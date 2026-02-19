const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const helmet = require('helmet');
const winston = require('winston');
const jwt = require('jsonwebtoken');
const PDFDocument = require('pdfkit');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()]
});

const pool = new Pool({
  host: process.env.DB_HOST, port: process.env.DB_PORT,
  database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD
});

const CANTON_TAXES = {
  'ZG': { name: 'Zug', corpRate: 11.85, incomeRate: 22.5, ranking: 1 },
  'SZ': { name: 'Schwyz', corpRate: 13.19, incomeRate: 22.6, ranking: 2 },
  'NW': { name: 'Nidwalden', corpRate: 11.97, incomeRate: 23.8, ranking: 3 },
  'LU': { name: 'Lucerne', corpRate: 12.32, incomeRate: 31.8, ranking: 7 },
  'ZH': { name: 'Zurich', corpRate: 19.61, incomeRate: 39.8, ranking: 18 },
  'GE': { name: 'Geneva', corpRate: 14.00, incomeRate: 45.0, ranking: 26 }
};

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

app.post('/tax/calculate', authenticate, async (req, res) => {
  const { profit, salary, dividend, canton } = req.body;
  const taxData = CANTON_TAXES[canton] || CANTON_TAXES['ZH'];

  const corpTax = (profit - salary) * (taxData.corpRate / 100);
  const dividendTax = dividend * (taxData.incomeRate / 100) * 0.7;
  const salaryTax = salary * (taxData.incomeRate / 100);
  const socialSecurity = salary * 0.12;
  const totalTax = corpTax + dividendTax + salaryTax + socialSecurity;

  res.json({
    canton: taxData.name,
    calculations: {
      corporateTax: Math.round(corpTax),
      salaryTax: Math.round(salaryTax),
      dividendTax: Math.round(dividendTax),
      socialSecurity: Math.round(socialSecurity),
      totalTax: Math.round(totalTax),
      effectiveRate: Math.round((totalTax / profit) * 100 * 100) / 100
    }
  });
});

app.get('/tax/cantons', authenticate, (req, res) => {
  res.json({ cantons: Object.entries(CANTON_TAXES).map(([code, data]) => ({ code, ...data })) });
});

app.post('/tax/vat-return', authenticate, async (req, res) => {
  const { year, quarter, revenue, inputVat } = req.body;
  const outputVat = revenue * 0.081;
  const netVat = outputVat - inputVat;

  const doc = new PDFDocument();
  const chunks = [];
  doc.on('data', chunk => chunks.push(chunk));
  doc.on('end', () => {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=vat-${year}-Q${quarter}.pdf`);
    res.send(Buffer.concat(chunks));
  });

  doc.fontSize(20).text('Swiss VAT Return', 50, 50);
  doc.fontSize(12).text(`Period: ${year} Q${quarter}`, 50, 80);
  doc.text(`Revenue: CHF ${revenue.toFixed(2)}`);
  doc.text(`Output VAT: CHF ${outputVat.toFixed(2)}`);
  doc.text(`Input VAT: CHF ${inputVat.toFixed(2)}`);
  doc.text(`Net VAT: CHF ${netVat.toFixed(2)}`);
  doc.end();
});

app.get('/health', (req, res) => res.json({ status: 'healthy' }));
app.listen(3000, () => logger.info('Tax Service on port 3000'));
