const amqp = require('amqplib');
const mongoose = require('mongoose');
const Tesseract = require('tesseract.js');
const axios = require('axios');
const sharp = require('sharp');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()]
});

const receiptSchema = new mongoose.Schema({
  userId: String, receiptId: String, ocrData: Object, status: String, processedAt: Date
});
const Receipt = mongoose.model('Receipt', receiptSchema);

mongoose.connect(process.env.MONGO_URI).then(() => logger.info('OCR Worker connected'));

const SWISS_MERCHANTS = ['migros','coop','aldi','lidl','denner','manor','sbb','swiss','post','swisscom','shell','bp','mcdonalds'];
const CATEGORIES = {
  'office': ['buro','office','papier'],
  'travel': ['bahn','sbb','zug','taxi'],
  'meals': ['restaurant','essen','mcdonalds'],
  'equipment': ['elektronik','computer']
};

async function processOCR(msg) {
  const { receiptId, imageUrl } = JSON.parse(msg.content.toString());
  try {
    logger.info(`Processing OCR: ${receiptId}`);
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const processed = await sharp(Buffer.from(response.data)).grayscale().normalize().toBuffer();

    const result = await Tesseract.recognize(processed, 'deu+eng+fra+ita');
    const text = result.data.text.toLowerCase();

    // Extract merchant
    let merchant = 'Unknown';
    for (const m of SWISS_MERCHANTS) if (text.includes(m)) merchant = m;

    // Extract amount
    let amount = 0;
    const amountMatch = text.match(/(?:total|summe)[\s:]*chf?\s*([\d\s\'.,]+)/i);
    if (amountMatch) amount = parseFloat(amountMatch[1].replace(/[\s\']/g, '').replace(',', '.'));

    // Extract date
    let date = new Date();
    const dateMatch = text.match(/(\d{1,2})[\./](\d{1,2})[\./](\d{2,4})/);
    if (dateMatch) {
      const [_, d, m, y] = dateMatch;
      date = new Date(parseInt(y) < 100 ? 2000 + parseInt(y) : parseInt(y), parseInt(m) - 1, parseInt(d));
    }

    // Determine category
    let category = 'other';
    for (const [cat, keywords] of Object.entries(CATEGORIES)) {
      if (keywords.some(k => text.includes(k))) category = cat;
    }

    // VAT calculation (Swiss standard 8.1%)
    const vatRate = text.includes('2.6') ? 2.6 : text.includes('3.8') ? 3.8 : 8.1;
    const netAmount = amount / (1 + vatRate / 100);
    const vatAmount = amount - netAmount;

    await Receipt.findOneAndUpdate({ receiptId }, {
      ocrData: { merchant, amount, date, category, vatRate, vatAmount: Math.round(vatAmount * 100) / 100, rawText: text },
      status: 'pending',
      processedAt: new Date()
    });

    logger.info(`OCR completed: ${receiptId}`);
  } catch (error) {
    logger.error(`OCR failed: ${receiptId}`, error);
    await Receipt.findOneAndUpdate({ receiptId }, { status: 'pending', 'ocrData.error': error.message });
  }
}

async function start() {
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  const ch = await conn.createChannel();
  await ch.assertQueue('ocr_queue', { durable: true });
  ch.prefetch(3);
  logger.info('OCR Worker started');
  ch.consume('ocr_queue', async (msg) => {
    await processOCR(msg);
    ch.ack(msg);
  });
}

start();
