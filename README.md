
# WhatsApp ↔ Telegram AI Bot (PoC)

Proof-of-concept for a two-way integration between WhatsApp and Telegram with AI-powered replies.

## Features
- WhatsApp ↔ Telegram message bridging
- AI-powered replies (OpenRouter/OpenAI)
- Bulk messaging with rate limiting
- Message scheduling
- Customer segmentation
- Link tracking
- Web dashboard

## Setup

1. Install dependencies:
```bash
# WhatsApp/API/Dashboard
npm install whatsapp-web.js qrcode-terminal express sqlite3 axios node-cron ejs dotenv

# Telegram
pip install python-telegram-bot requests
```

2. Create `.env` file in `config/`:
```env
OPENROUTER_API_KEY="your_api_key"
TELEGRAM_BOT_TOKEN="your_bot_token"
```

3. Add phone numbers to `samples/numbers.txt`

## Running
```bash
# Terminal 1 (WhatsApp + API + Dashboard)
node whatsapp-bot/index.js

# Terminal 2 (Telegram)
python telegram-bot/bot.py
```

## Usage
- **WhatsApp**: Scan QR code, then:
  - Send `send:+1234567890` to trigger offer
  - Send any message for AI reply
- **Telegram**:
  - Start with `/start`
  - Send `+1234567890` to trigger offer
  - Use buttons for other actions
- **Dashboard**: `http://localhost:3000/dashboard`


