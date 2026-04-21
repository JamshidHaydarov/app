import { Telegraf } from 'telegraf';
import config from '../config.js';
import db from '../database/db.js';
import { getBotT, getUserLanguage } from '../i18n/botTranslations.js';

let clientBot = null;

function formatPrice(priceInCents) {
  const price = priceInCents / 100;
  return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price) + ' сум';
}

// Ensure subscribers table exists
function ensureTable() {
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS bot_subscribers (
      user_id INTEGER PRIMARY KEY,
      first_name TEXT DEFAULT '',
      username TEXT DEFAULT '',
      subscribed_at TEXT DEFAULT (datetime('now'))
    )`);
  } catch {}
}

if (config.CLIENT_BOT_TOKEN) {
  clientBot = new Telegraf(config.CLIENT_BOT_TOKEN);

  clientBot.start((ctx) => {
    if (ctx.chat.type !== 'private') return;

    ensureTable();

    const userId = ctx.from.id;
    const firstName = ctx.from.first_name || '';
    const username = ctx.from.username || '';

    // Register as subscriber
    const existing = db.prepare('SELECT user_id FROM bot_subscribers WHERE user_id = ?').get(userId);
    if (!existing) {
      db.prepare('INSERT INTO bot_subscribers (user_id, first_name, username) VALUES (?, ?, ?)').run(userId, firstName, username);
    }

    const lang = getUserLanguage(db, userId);
    const t = getBotT(lang);
    ctx.reply(t('client_welcome'));
  });

  clientBot.command('help', (ctx) => {
    const lang = getUserLanguage(db, ctx.from.id);
    const t = getBotT(lang);
    ctx.reply(t('client_help'));
  });
}

// Send order status notification to user via client bot
export async function sendOrderStatus(userId, order, status, items) {
  if (!clientBot) return;

  const lang = getUserLanguage(db, userId);
  const t = getBotT(lang);
  const webapp = config.WEBAPP_URL;
  const trackUrl = webapp ? `${webapp}/orders/${order.id}?lang=${lang}` : null;

  const statusEmojis = {
    pending: '📋', confirmed: '✅', preparing: '🍳',
    delivering: '🚗', delivered: '🎉', cancelled: '❌',
  };

  const emoji = statusEmojis[status];
  const title = t(`status_${status}_title`);
  const text = t(`status_${status}_text`);
  if (!title || title.startsWith('status_')) return;

  let msg = `${emoji} <b>${title} — #${order.id}</b>\n\n`;
  msg += `${text}\n`;

  if (status === 'pending' && items && items.length > 0) {
    msg += `\n🛒 <b>${t('order_contents')}:</b>\n`;
    items.forEach(i => {
      msg += `  • ${i.product_name} x${i.quantity} — ${formatPrice(i.subtotal)}\n`;
    });
    msg += `\n💰 <b>${t('total_label')}: ${formatPrice(order.total)}</b>\n`;
    if (order.estimated_delivery) {
      const eta = new Date(order.estimated_delivery);
      const timeStr = eta.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' });
      msg += `🕐 ${t('estimated_time')}: ${timeStr}\n`;
    }
  }

  if (status === 'delivering' && order.estimated_delivery) {
    const eta = new Date(order.estimated_delivery);
    const timeStr = eta.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' });
    msg += `\n🕐 ${t('estimated_time')}: ${timeStr}\n`;
  }

  const keyboard = [];
  if (trackUrl) {
    keyboard.push([{ text: t('track_order'), web_app: { url: trackUrl } }]);
  }

  try {
    await clientBot.telegram.sendMessage(userId, msg, {
      parse_mode: 'HTML',
      reply_markup: keyboard.length > 0 ? { inline_keyboard: keyboard } : undefined,
    });
    return true;
  } catch (e) {
    console.error(`[ClientBot] Failed to notify user ${userId} about order #${order.id}:`, e.message);
    return false;
  }
}

// Send broadcast message to all subscribers
export async function sendBroadcast(text, options = {}) {
  if (!clientBot) return { sent: 0, failed: 0 };

  ensureTable();
  const subscribers = db.prepare('SELECT user_id FROM bot_subscribers').all();

  let sent = 0;
  let failed = 0;

  for (const sub of subscribers) {
    try {
      if (options.photo) {
        await clientBot.telegram.sendPhoto(sub.user_id, options.photo, {
          caption: text,
          parse_mode: 'HTML',
        });
      } else {
        await clientBot.telegram.sendMessage(sub.user_id, text, {
          parse_mode: 'HTML',
          disable_web_page_preview: options.disablePreview || false,
        });
      }
      sent++;
      await new Promise(r => setTimeout(r, 50));
    } catch (e) {
      failed++;
      if (e.response?.error_code === 403) {
        db.prepare('DELETE FROM bot_subscribers WHERE user_id = ?').run(sub.user_id);
      }
    }
  }

  return { sent, failed, total: subscribers.length };
}

// Get subscriber count
export function getSubscriberCount() {
  ensureTable();
  const row = db.prepare('SELECT COUNT(*) as count FROM bot_subscribers').get();
  return row?.count || 0;
}

export default clientBot;
