// api/telegram-webhook.js
const TelegramBot = require('node-telegram-bot-api');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_SECRET = process.env.ADMIN_SECRET; // optional extra check

const sessions = global._halo_sessions || (global._halo_sessions = {});

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    const update = req.body;
    const bot = new TelegramBot(BOT_TOKEN);

    // Handle inline button clicks
    if (update.callback_query) {
      const cb = update.callback_query;
      const data = cb.data; // e.g. "approve|sess_123"
      const [action, sessionId] = data.split('|');

      if (!sessions[sessionId]) {
        await bot.answerCallbackQuery(cb.id, { text: 'Session expired or not found.' });
        return res.status(200).end();
      }

      const s = sessions[sessionId];

      if (action === 'approve') {
        s.status = 'otp_sent';
        await bot.answerCallbackQuery(cb.id, { text: '✅ Approved' });
        await bot.editMessageReplyMarkup(
          { inline_keyboard: [] },
          { chat_id: cb.message.chat.id, message_id: cb.message.message_id }
        );
        await bot.sendMessage(
          cb.message.chat.id,
          `✅ Approved session \`${sessionId}\` for +255${s.phone}`,
          { parse_mode: 'Markdown' }
        );
      } else if (action === 'decline') {
        s.status = 'declined';
        await bot.answerCallbackQuery(cb.id, { text: '❌ Declined' });
        await bot.editMessageReplyMarkup(
          { inline_keyboard: [] },
          { chat_id: cb.message.chat.id, message_id: cb.message.message_id }
        );
        await bot.sendMessage(
          cb.message.chat.id,
          `❌ Declined session \`${sessionId}\` for +255${s.phone}`,
          { parse_mode: 'Markdown' }
        );
      }

      return res.status(200).end();
    }

    return res.status(200).end();
  } catch (err) {
    console.error('telegram-webhook error:', err);
    return res.status(200).end(); // always 200 so Telegram doesn't retry
  }
};
