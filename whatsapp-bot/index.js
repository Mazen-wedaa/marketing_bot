require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');
const cron = require('node-cron');
const db = require('../db/database');
const { isAbusive, trackLink } = require('./utils');
const fs = require('fs');
const path = require('path');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true }
});

// QR Code for authentication
client.on('qr', (qr) => {
  qrcode.generate(qr, { small: true });
});

// WhatsApp client ready
client.on('ready', () => {
  console.log('WhatsApp Client is ready!');
  initScheduler();
});

// Message handling
client.on('message', async (msg) => {
  try {
    const sender = msg.from.split('@')[0];
    
    // Command handling: send:+
    if (msg.body.startsWith('send:+')) {
      const number = msg.body.split('+')[1];
      await sendOffer(number);
      return;
    }
    
    // Content filtering
    if (isAbusive(msg.body)) {
      msg.reply('Please maintain respectful communication.');
      return;
    }
    
    // AI-powered replies
    const aiResponse = await getAIResponse(msg.body);
    await msg.reply(aiResponse);
    
    // Save to DB
    db.addMessage({
      phone: sender,
      type: 'ai_reply',
      content: aiResponse
    });
  } catch (error) {
    console.error('Message handling error:', error);
  }
});

// Send offer to a number
async function sendOffer(number, type = 'offer', segment = 'new') {
  try {
    const formattedNumber = number.replace(/\D/g, '') + '@c.us';
    let message = 'Check out our exclusive offer!';
    
    // Segment-based messaging
    if (segment === 'VIP') message = 'VIP offer just for you!';
    if (segment === 'engaged') message = 'Special offer for engaged customers!';
    
    // Add tracking to links
    const trackedMessage = trackLink(message);
    
    await client.sendMessage(formattedNumber, trackedMessage);
    console.log(`Offer sent to ${formattedNumber}`);
    
    // Save to DB
    db.addMessage({
      phone: formattedNumber,
      type,
      content: trackedMessage,
      segment
    });
  } catch (error) {
    console.error('Send offer error:', error);
  }
}

// Bulk messaging from file
async function bulkSend(filePath, type = 'offer') {
  const numbers = fs.readFileSync(path.resolve(__dirname, filePath), 'utf-8')
    .split('\n')
    .filter(num => num.trim());
  
  for (const number of numbers) {
    await sendOffer(number, type);
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 30000));
  }
}

// Get AI response
async function getAIResponse(prompt) {
  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'openai/gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }]
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`
      }
    });
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('AI error:', error);
    return 'I encountered an error. Please try again later.';
  }
}

// Initialize scheduler
function initScheduler() {
  // Weekly promo every Monday at 10 AM
  cron.schedule('0 10 * * 1', () => {
    bulkSend('../samples/numbers.txt', 'weekly_promo');
  });
  
  // Add more schedules as needed
}

client.initialize();

