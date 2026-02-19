const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const Minio = require('minio');
const amqp = require('amqplib');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');
const helmet = require('helmet');
const winston = require('winston');
const jwt = require('jsonwebtoken');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()]
});

const receiptSchema = new mongoose.Schema({
  userId: String,
  receiptId: String,
  originalImageUrl: String,
  processedImageUrl: String,
  thumbnailUrl: String,
  ocrData: Object,
  status: { type: String, default: 'processing' },
  uploadedAt: { type: Date, default: Date.now }
});

const Receipt = mongoose.model('Receipt', receiptSchema);

const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT,
  port: parseInt(process.env.MINIO_PORT),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY
});

mongoose.connect(process.env.MONGO_URI).then(() => logger.info('MongoDB connected'));

let channel;
amqp.connect(process.env.RABBITMQ_URL).then(conn => conn.createChannel()).then(ch => {
  channel = ch;
  ch.assertQueue('ocr_queue', { durable: true });
});

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));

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

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.post('/receipts', authenticate, upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const receiptId = uuidv4();
    const userId = req.user.userId;

    const processed = await sharp(req.file.buffer).resize(2048, 2048, { fit: 'inside' }).jpeg({ quality: 85 }).toBuffer();
    const thumbnail = await sharp(req.file.buffer).resize(300, 300, { fit: 'cover' }).jpeg({ quality: 70 }).toBuffer();

    const bucket = 'receipts';
    await minioClient.putObject(bucket, `${userId}/${receiptId}/original.jpg`, req.file.buffer);
    await minioClient.putObject(bucket, `${userId}/${receiptId}/processed.jpg`, processed, 'image/jpeg');
    await minioClient.putObject(bucket, `${userId}/${receiptId}/thumb.jpg`, thumbnail, 'image/jpeg');

    const protocol = process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http';
    const baseUrl = `${protocol}://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${bucket}`;

    const receipt = new Receipt({
      userId,
      receiptId,
      originalImageUrl: `${baseUrl}/${userId}/${receiptId}/original.jpg`,
      processedImageUrl: `${baseUrl}/${userId}/${receiptId}/processed.jpg`,
      thumbnailUrl: `${baseUrl}/${userId}/${receiptId}/thumb.jpg`,
      status: 'processing'
    });
    await receipt.save();

    if (channel) {
      channel.sendToQueue('ocr_queue', Buffer.from(JSON.stringify({ receiptId, userId, imageUrl: receipt.processedImageUrl })), { persistent: true });
    }

    res.status(201).json({ receiptId, status: 'processing', thumbnailUrl: receipt.thumbnailUrl });
  } catch (error) {
    logger.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

app.get('/receipts', authenticate, async (req, res) => {
  const receipts = await Receipt.find({ userId: req.user.userId }).sort({ uploadedAt: -1 });
  res.json({ receipts });
});

app.get('/receipts/:receiptId', authenticate, async (req, res) => {
  const receipt = await Receipt.findOne({ receiptId: req.params.receiptId, userId: req.user.userId });
  if (!receipt) return res.status(404).json({ error: 'Not found' });
  res.json({ receipt });
});

app.get('/health', (req, res) => res.json({ status: 'healthy' }));

app.listen(3000, () => logger.info('Receipt Service on port 3000'));
