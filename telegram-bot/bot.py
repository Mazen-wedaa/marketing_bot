import os
import requests
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, CallbackQueryHandler, ContextTypes, filters

TELEGRAM_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
if not TELEGRAM_TOKEN:
    raise RuntimeError("TELEGRAM_BOT_TOKEN environment variable is required")
API_URL = "http://localhost:3000/send"

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    keyboard = [
        [InlineKeyboardButton("Send Offer", callback_data='offer')],
        [InlineKeyboardButton("Schedule Reminder", callback_data='reminder')],
        [InlineKeyboardButton("Send Discount Code", callback_data='discount')]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    await update.message.reply_text(
        "Welcome to the WhatsApp Bridge Bot!\n\n"
        "Send a phone number starting with '+' to send an offer\n"
        "Or use the buttons below:",
        reply_markup=reply_markup
    )

async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    text = update.message.text
    if text.startswith('+'):
        number = text.strip()
        response = requests.post(API_URL, json={'number': number[1:], 'type': 'offer'}) # Escaped single quotes
        if response.status_code == 200:
            await update.message.reply_text(f"Offer sent to {number}!")
        else:
            await update.message.reply_text("Failed to send offer.")
    else:
        await update.message.reply_text("Please send a number starting with +")

async def button_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()
    
    if query.data == 'offer':
        await query.edit_message_text(text="Send the phone number starting with +")
    elif query.data == 'reminder':
        await schedule_reminder(query.message)
    elif query.data == 'discount':
        await send_discount_code(query.message)

async def schedule_reminder(message):
    # Implement scheduling logic
    await message.reply_text("Reminder scheduled successfully!")

async def send_discount_code(message):
    # Implement discount logic
    await message.reply_text("Discount code sent!")

def main():
    app = Application.builder().token(TELEGRAM_TOKEN).build()
    
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    app.add_handler(CallbackQueryHandler(button_handler))
    
    app.run_polling()

if __name__ == '__main__':
    main()

