const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const helmet = require('helmet');
const winston = require('winston');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const XLSX = require('xlsx');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()]
});

const pool = new Pool({
  host: process.env.DB_HOST, port: process.env.DB_PORT,
  database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD
});

// Swiss Chart of Accounts
const ACCOUNTS = {
  '1020': { name: 'Bank', type: 'asset' },
  '6000': { name: 'Office Expenses', type: 'expense' },
  '6100': { name: 'Travel', type: 'expense' },
  '6200': { name: 'Meals', type: 'expense' },
  '6300': { name: 'Marketing', type: 'expense' },
  '6400': { name: 'Equipment', type: 'expense' },
  '6500': { name: 'Rent', type: 'expense' },
  '6700': { name: 'Salaries', type: 'expense' },
  '3000': { name: 'Sales Revenue', type: 'revenue' }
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

// Create journal entry
app.post('/accounting/entries', authenticate, async (req, res) => {
  try {
    const { date, description, entries, receiptId } = req.body;
    const totalDebit = entries.reduce((sum, e) => sum + (e.debit || 0), 0);
    const totalCredit = entries.reduce((sum, e) => sum + (e.credit || 0), 0);

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return res.status(400).json({ error: 'Debits must equal credits' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const journalId = uuidv4();

      await client.query(
        `INSERT INTO journal_entries (id, user_id, entry_date, description, total_amount, created_at)
         VALUES ($1, $2, $3, $4, $5, NOW())`,
        [journalId, req.user.userId, date, description, totalDebit]
      );

      for (const entry of entries) {
        await client.query(
          `INSERT INTO journal_lines (id, journal_entry_id, account_code, debit, credit, description)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [uuidv4(), journalId, entry.accountCode, entry.debit || 0, entry.credit || 0, entry.description]
        );
      }

      await client.query('COMMIT');
      res.json({ journalId, message: 'Entry created' });
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  } catch (error) {
    logger.error('Accounting error:', error);
    res.status(500).json({ error: 'Failed to create entry' });
  }
});

// Get ledger
app.get('/accounting/ledger', authenticate, async (req, res) => {
  const result = await pool.query(
    `SELECT je.entry_date, je.description, jl.account_code, jl.debit, jl.credit, jl.description as line_desc
     FROM journal_entries je
     JOIN journal_lines jl ON je.id = jl.journal_entry_id
     WHERE je.user_id = $1
     ORDER BY je.entry_date DESC`,
    [req.user.userId]
  );
  res.json({ entries: result.rows });
});

// Export to Excel
app.get('/accounting/export', authenticate, async (req, res) => {
  const result = await pool.query(
    `SELECT je.entry_date, je.description, jl.account_code, jl.debit, jl.credit
     FROM journal_entries je
     JOIN journal_lines jl ON je.id = jl.journal_entry_id
     WHERE je.user_id = $1`,
    [req.user.userId]
  );

  const ws = XLSX.utils.json_to_sheet(result.rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Ledger');

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Disposition', 'attachment; filename=accounting.xlsx');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buffer);
});

app.get('/health', (req, res) => res.json({ status: 'healthy' }));
app.listen(3000, () => logger.info('Accounting Service on port 3000'));
