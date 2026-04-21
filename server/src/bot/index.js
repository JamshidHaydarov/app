import { Telegraf } from 'telegraf';
import config from '../config.js';
import db from '../database/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sendBroadcast, getSubscriberCount } from './clientBot.js';
import { getBotT, getUserLanguage } from '../i18n/botTranslations.js';
import { escapeHtml } from '../utils/escapeHtml.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHAT_ID_FILE = path.join(__dirname, '..', '..', 'admin_chat_id.json');
const COURIER_CHAT_ID_FILE = path.join(__dirname, '..', '..', 'courier_chat_id.json');

let bot = null;

const broadcastState = new Map();

function getAdminChatId() {
  if (config.ADMIN_CHAT_ID) return config.ADMIN_CHAT_ID;
  try {
    const data = JSON.parse(fs.readFileSync(CHAT_ID_FILE, 'utf-8'));
    return data.chatId || null;
  } catch {
    return null;
  }
}

function getCourierChatId() {
  try {
    const data = JSON.parse(fs.readFileSync(COURIER_CHAT_ID_FILE, 'utf-8'));
    return data.chatId || null;
  } catch {
    return null;
  }
}

function saveCourierChatId(chatId) {
  fs.writeFileSync(COURIER_CHAT_ID_FILE, JSON.stringify({ chatId }), 'utf-8');
  console.log(`Courier group chat ID saved: ${chatId}`);
}

function formatPrice(priceInCents) {
  const price = priceInCents / 100;
  return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price) + ' сум';
}

if (config.BOT_TOKEN) {
  bot = new Telegraf(config.BOT_TOKEN);

  bot.use((ctx, next) => {
    console.log(`[BOT] Update type=${ctx.updateType}, chat=${ctx.chat?.id} (${ctx.chat?.type}), text="${ctx.message?.text || ''}"` );
    return next();
  });

  function isAdmin(ctx) {
    const userId = String(ctx.from.id);
    return config.ADMIN_USER_IDS.includes(userId);
  }

  bot.start((ctx) => {
    const isPrivate = ctx.chat.type === 'private';
    if (!isPrivate) {
      return ctx.reply('Бот активен в этой группе. Заявки на заказы будут приходить сюда.');
    }

    const photoPath = path.join(__dirname, '..', '..', 'assets', 'logo.jpg');
    ctx.replyWithPhoto({ source: photoPath }, {
      caption: '🌐 Выберите язык / Tilni tanlang / Choose language:',
      reply_markup: {
        inline_keyboard: [
          [
            { text: '🇷🇺 Русский', callback_data: 'lang_ru' },
            { text: '🇺🇿 O\'zbek', callback_data: 'lang_uz' },
            { text: '🇬🇧 English', callback_data: 'lang_en' }
          ]
        ]
      }
    }).catch((err) => {
      console.error('Failed to send photo:', err.message);
      ctx.reply('🌐 Выберите язык / Tilni tanlang / Choose language:', {
        reply_markup: {
          inline_keyboard: [
            [
              { text: '🇷🇺 Русский', callback_data: 'lang_ru' },
              { text: '🇺🇿 O\'zbek', callback_data: 'lang_uz' },
              { text: '🇬🇧 English', callback_data: 'lang_en' }
            ]
          ]
        }
      });
    });
  });

  bot.action(/^lang_(ru|uz|en)$/, (ctx) => {
    const lang = ctx.match[1];
    const userId = String(ctx.from.id);
    const t = getBotT(lang);

    try {
      const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
      if (existing) {
        db.prepare(`UPDATE users SET language_code = ?, updated_at = datetime('now') WHERE id = ?`).run(lang, userId);
      }
    } catch (e) {
      console.error('Error saving language:', e.message);
    }

    ctx.answerCbQuery(t('language_set'));

    const webappUrl = config.WEBAPP_URL
      ? `${config.WEBAPP_URL}?lang=${lang}`
      : null;

    if (webappUrl) {
      ctx.editMessageCaption(t('welcome'), {
        reply_markup: {
          inline_keyboard: [
            [{ text: t('open_menu'), web_app: { url: webappUrl } }]
          ]
        }
      }).catch(() => {
        ctx.editMessageText(t('welcome'), {
          reply_markup: {
            inline_keyboard: [
              [{ text: t('open_menu'), web_app: { url: webappUrl } }]
            ]
          }
        }).catch(() => {});
      });
    } else {
      ctx.editMessageText(t('welcome_no_https')).catch(() => {});
    }
  });

  bot.command('myorders', (ctx) => {
    const lang = getUserLanguage(db, ctx.from.id);
    const t = getBotT(lang);
    if (config.WEBAPP_URL) {
      ctx.reply(t('my_orders_text'), {
        reply_markup: {
          inline_keyboard: [[
            { text: t('my_orders_btn'), web_app: { url: `${config.WEBAPP_URL}/orders?lang=${lang}` } }
          ]]
        }
      });
    } else {
      ctx.reply(t('my_orders_no_web'));
    }
  });

  bot.command('help', (ctx) => {
    const lang = getUserLanguage(db, ctx.from.id);
    const t = getBotT(lang);
    let text = t('help_text');
    if (isAdmin(ctx)) {
      text += t('help_admin');
    }
    ctx.reply(text);
  });

  bot.command('chatid', (ctx) => {
    ctx.reply(`Telegram Chat ID: <code>${ctx.chat.id}</code>\n\nСкопируйте этот ID и вставьте его в админ панели в поле "Telegram Chat ID (Группа)" для нужного ресторана.`, { parse_mode: 'HTML' });
  });

  bot.command('setcouriers', (ctx) => {
    if (!isAdmin(ctx)) return;
    const currentId = getCourierChatId();
    if (String(currentId) !== String(ctx.chat.id)) {
      saveCourierChatId(String(ctx.chat.id));
    }
    ctx.reply('✅ Эта группа установлена как группа курьеров!');
  });

  // /broadcast — начать рассылку
  bot.command('broadcast', (ctx) => {
    if (!isAdmin(ctx)) return;
    const count = getSubscriberCount();
    broadcastState.set(ctx.from.id, { step: 'awaiting_message' });
    ctx.reply(
      `📢 <b>Рассылка</b>\n\n` +
      `Подписчиков: <b>${count}</b>\n\n` +
      `Отправьте сообщение для рассылки (текст или фото с подписью).\n` +
      `Для отмены: /cancel_broadcast`,
      { parse_mode: 'HTML' }
    );
  });

    bot.command('cancel_broadcast', (ctx) => {
    if (broadcastState.has(ctx.from.id)) {
      broadcastState.delete(ctx.from.id);
      ctx.reply('❌ Рассылка отменена.');
    }
  });

  bot.command('subscribers', (ctx) => {
    if (!isAdmin(ctx)) return;
    const count = getSubscriberCount();
    ctx.reply(`👥 Подписчиков клиентского бота: <b>${count}</b>`, { parse_mode: 'HTML' });
  });

  bot.on('message', async (ctx, next) => {
    const state = broadcastState.get(ctx.from?.id);
    if (!state || state.step !== 'awaiting_message') return next();

    const isPhoto = ctx.message.photo && ctx.message.photo.length > 0;
    const text = isPhoto ? (ctx.message.caption || '') : ctx.message.text;

    if (!text && !isPhoto) {
      ctx.reply('Отправьте текстовое сообщение или фото с подписью.');
      return;
    }

    broadcastState.set(ctx.from.id, {
      step: 'confirming',
      text,
      photo: isPhoto ? ctx.message.photo[ctx.message.photo.length - 1].file_id : null,
    });

    let preview = `📢 <b>Предпросмотр рассылки:</b>\n\n${text || '(фото без текста)'}\n\n`;
    preview += isPhoto ? '📸 С фото\n\n' : '';
    preview += `Отправить всем подписчикам?`;

    ctx.reply(preview, {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ Отправить', callback_data: 'broadcast_confirm' },
          { text: '❌ Отмена', callback_data: 'broadcast_cancel' },
        ]]
      }
    });
  });

  bot.action('broadcast_confirm', async (ctx) => {
    const state = broadcastState.get(ctx.from.id);
    if (!state || state.step !== 'confirming') {
      return ctx.answerCbQuery('Нет активной рассылки');
    }

    broadcastState.delete(ctx.from.id);
    ctx.answerCbQuery('Отправляем...');

    try {
      await ctx.editMessageText('📤 Рассылка отправляется...');
    } catch {}

    const result = await sendBroadcast(state.text, { photo: state.photo });

    try {
      await ctx.editMessageText(
        `✅ <b>Рассылка завершена</b>\n\n` +
        `📤 Отправлено: ${result.sent}\n` +
        `❌ Ошибок: ${result.failed}\n` +
        `👥 Всего: ${result.total}`,
        { parse_mode: 'HTML' }
      );
    } catch {}
  });

  bot.action('broadcast_cancel', (ctx) => {
    broadcastState.delete(ctx.from.id);
    ctx.answerCbQuery('Рассылка отменена');
    try {
      ctx.editMessageText('❌ Рассылка отменена.');
    } catch {}
  });

  bot.action(/^accept_order_(\d+)$/, async (ctx) => {
    const orderId = ctx.match[1];
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);

    if (!order) {
      return ctx.answerCbQuery('Заказ не найден');
    }
    if (order.status !== 'pending') {
      return ctx.answerCbQuery('Заказ уже обработан');
    }

    db.prepare("UPDATE orders SET status = 'confirmed', updated_at = datetime('now') WHERE id = ?").run(orderId);

    const acceptedBy = ctx.from.first_name + (ctx.from.last_name ? ' ' + ctx.from.last_name : '');

    try {
      await ctx.editMessageText(
        ctx.callbackQuery.message.text + `\n\n✅ Принял: ${acceptedBy}`,
        {
          reply_markup: {
            inline_keyboard: [[
              { text: '🍳 Готовится', callback_data: `preparing_order_${orderId}` }
            ]]
          }
        }
      );
    } catch (e) {
      console.error('Error updating message:', e.message);
    }

    ctx.answerCbQuery('Заказ принят!');
  });

  bot.action(/^preparing_order_(\d+)$/, async (ctx) => {
    const orderId = ctx.match[1];
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);

    if (!order) return ctx.answerCbQuery('Заказ не найден');
    if (order.status !== 'confirmed') return ctx.answerCbQuery('Заказ не в статусе "Принят"');

    db.prepare("UPDATE orders SET status = 'preparing', updated_at = datetime('now') WHERE id = ?").run(orderId);

    const preparedBy = ctx.from.first_name + (ctx.from.last_name ? ' ' + ctx.from.last_name : '');

    try {
      await ctx.editMessageText(
        ctx.callbackQuery.message.text + `\n🍳 Отправлено в рестораны: ${preparedBy}\nОжидание приготовления...`,
        { reply_markup: { inline_keyboard: [] } }
      );
    } catch (e) {
      console.error('Error updating message:', e.message);
    }

    const involved = db.prepare(`
      SELECT DISTINCT p.restaurant_id, r.name, r.telegram_chat_id
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN restaurants r ON p.restaurant_id = r.id
      WHERE oi.order_id = ?
    `).all(orderId);

    let sentCount = 0;
    for (const rest of involved) {
      if (!rest.telegram_chat_id) continue;
      
      const items = db.prepare(`
        SELECT oi.product_name, oi.quantity 
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ? AND p.restaurant_id = ?
      `).all(orderId, rest.restaurant_id);

      db.prepare(`INSERT OR IGNORE INTO order_restaurant_status (order_id, restaurant_id, is_ready) VALUES (?, ?, 0)`).run(orderId, rest.restaurant_id);
      
      let msg = `🆕 <b>Заказ #${orderId}</b>\n`;
      msg += `Вам нужно приготовить:\n\n`;
      items.forEach(i => msg += `  • ${i.product_name} x${i.quantity}\n`);
      
      try {
        await bot.telegram.sendMessage(rest.telegram_chat_id, msg, {
          parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [[{ text: '✅ Наша часть готова!', callback_data: `restaurant_ready_${orderId}_${rest.restaurant_id}` }]]
          }
        });
        sentCount++;
      } catch (e) {
        console.error('Failed to notify restaurant:', e.message);
      }
    }

    if (sentCount === 0) {
      const adminChatId = getAdminChatId();
      if (adminChatId) {
        try {
          await bot.telegram.sendMessage(adminChatId, `⚠️ <b>Внимание!</b> Ни у одного ресторана в заказе #${orderId} нет привязанной группы.\n\nЗаказ автоматически готов для курьера:`, {
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: [[{ text: '🚖 Искать курьера', callback_data: `find_courier_${orderId}` }]] }
          });
        } catch (e) {}
      }
    }

    try {
      const userLang = getUserLanguage(db, order.user_id);
      const ut = getBotT(userLang);
      await bot.telegram.sendMessage(order.user_id,
        `🍳 <b>${ut('status_preparing_title')} — #${order.id}</b>\n\n${ut('status_preparing_text')}`,
        { parse_mode: 'HTML' }
      );
    } catch (e) {
      console.error(`Failed to notify user about preparing:`, e.message);
    }

    ctx.answerCbQuery('Заказы разосланы по ресторанам!');
  });

  bot.action(/^restaurant_ready_(\d+)_(\d+)$/, async (ctx) => {
    const orderId = ctx.match[1];
    const restId = ctx.match[2];

    db.prepare('UPDATE order_restaurant_status SET is_ready = 1 WHERE order_id = ? AND restaurant_id = ?').run(orderId, restId);

    try {
      await ctx.editMessageText(
        ctx.callbackQuery.message.text + `\n\n✅ Отмечено как готовое (${ctx.from.first_name})!`,
        { parse_mode: 'HTML', reply_markup: { inline_keyboard: [] } }
      );
    } catch (e) {}

    const pending = db.prepare('SELECT COUNT(*) as c FROM order_restaurant_status WHERE order_id = ? AND is_ready = 0').get(orderId).c;
    
    if (pending === 0) {
       const adminChatId = getAdminChatId();
       const msgHtml = `✅ <b>Все приготовили заказ #${orderId}!</b>\n\nМожно отправлять курьера.`;
       const kbd = { inline_keyboard: [[{ text: '🚖 Искать курьера', callback_data: `find_courier_${orderId}` }]] };

       if (adminChatId) {
         try {
           await bot.telegram.sendMessage(adminChatId, `✅ <b>Все рестораны приготовили заказ #${orderId}!</b>\n\nМожно отправлять курьера.`, {
             parse_mode: 'HTML',
             reply_markup: kbd
           });
         } catch (e) {}
       }

       const involved = db.prepare(`
         SELECT DISTINCT r.telegram_chat_id
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         JOIN restaurants r ON p.restaurant_id = r.id
         WHERE oi.order_id = ?
       `).all(orderId);

       for (const rest of involved) {
         if (!rest.telegram_chat_id || String(rest.telegram_chat_id) === String(adminChatId)) continue;
         try {
           await bot.telegram.sendMessage(rest.telegram_chat_id, msgHtml, { parse_mode: 'HTML', reply_markup: kbd });
         } catch (e) {}
       }
    }
    
    ctx.answerCbQuery('Готовность подтверждена!');
  });

  bot.action(/^find_courier_(\d+)$/, async (ctx) => {
    const orderId = ctx.match[1];
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);

    if (!order) return ctx.answerCbQuery('Заказ не найден');

    const courierChatId = getCourierChatId();
    if (!courierChatId) {
      return ctx.answerCbQuery('Группа курьеров не настроена. Добавьте бота в группу и используйте /setcouriers', { show_alert: true });
    }

    try {
      await ctx.editMessageText(
        ctx.callbackQuery.message.text + `\n⏳ Ищем курьера...`,
        { parse_mode: 'HTML' }
      );
    } catch (e) {}

    const itemsInfo = db.prepare(`
      SELECT oi.product_name, oi.quantity, oi.subtotal, r.name as restaurant_name, r.telegram_chat_id
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN restaurants r ON p.restaurant_id = r.id
      WHERE oi.order_id = ?
    `).all(orderId);

    const isMultiRestaurant = new Set(itemsInfo.map(i => i.restaurant_name)).size > 1;

    const paymentLabel = order.payment_method === 'cash' ? 'Наличными' : 'Картой';
    let msg = `🆕 <b>Новый заказ для курьеров!</b>\n\n`;
    msg += `📦 <b>Заказ #${order.id}</b>\n\n`;
    if (isMultiRestaurant) {
      msg += `🚨 <b>ВНИМАНИЕ! СБОРНЫЙ ЗАКАЗ ИЗ НЕСКОЛЬКИХ РЕСТОРАНОВ!</b>\n`;
      msg += `Курьер, который примет этот заказ, <b>обязан забрать все части заказа из всех указанных ресторанов</b> и доставить их клиенту.\n\n`;
    }
    msg += `🛒 <b>Состав заказа:</b>\n`;
    itemsInfo.forEach(i => {
      msg += `  • ${i.product_name} x${i.quantity} — ${formatPrice(i.subtotal)} <i>(${i.restaurant_name})</i>\n`;
    });
    msg += `\nАдрес клиента ➡️ ${order.address_street}`;
    if (order.address_apartment) msg += `, кв. ${order.address_apartment}`;
    msg += `\n📞 Тел: ${order.phone}\n`;
    if (order.address_comment) msg += `💬 Коммент: ${order.address_comment}\n`;
    msg += `💰 Оплата: ${paymentLabel} на ${formatPrice(order.total)}\n`;

    if (courierChatId) {
      try {
        await bot.telegram.sendMessage(courierChatId, msg, {
          parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [[
              { text: '🙋‍♂️ Я отвезу!', callback_data: `take_delivery_${order.id}` }
            ]]
          }
        });
        if (order.address_latitude && order.address_longitude) {
           await bot.telegram.sendLocation(courierChatId, order.address_latitude, order.address_longitude);
        }
      } catch (e) {
        console.error(`Failed to broadcast to couriers in group ${courierChatId}:`, e.message);
      }
    }
    
    ctx.answerCbQuery('Запрос отправлен курьерам!');
  });

  bot.action(/^take_delivery_(\d+)$/, async (ctx) => {
    const orderId = ctx.match[1];
    let order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);

    if (!order) return ctx.answerCbQuery('Заказ не найден');
    if (order.status === 'courier_assigned' || order.status === 'delivering' || order.status === 'delivered') {
      return ctx.answerCbQuery('Этот заказ уже забрал другой курьер!', { show_alert: true });
    }

    const courierName = ctx.from.first_name + (ctx.from.last_name ? ' ' + ctx.from.last_name : '');
    
    try {
      db.prepare("UPDATE orders SET status = 'courier_assigned', courier_name = ?, updated_at = datetime('now') WHERE id = ?").run(courierName, orderId);
    } catch (e) {
      db.prepare("UPDATE orders SET status = 'courier_assigned', updated_at = datetime('now') WHERE id = ?").run(orderId);
    }

    try {
      await ctx.editMessageText(
        ctx.callbackQuery.message.text + `\n\n✅ <b>Забрал:</b> ${courierName}`,
        { parse_mode: 'HTML' }
      );
    } catch (e) {}

    const adminChatId = getAdminChatId();
    
    const involvedCountQuery = db.prepare(`
      SELECT COUNT(DISTINCT p.restaurant_id) as c
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).get(orderId);
    
    let courierMsg = `🚖 <b>Курьер найден!</b>\nКурьер <b>${courierName}</b> принял заказ #${order.id}. `;
    if (involvedCountQuery && involvedCountQuery.c > 1) {
      courierMsg += `<b>ВНИМАНИЕ! Этот заказ из нескольких ресторанов, курьер обязан забрать все составляющие из всех ресторанов!</b>\nЖдем курьера.`;
    } else {
      courierMsg += `Ждем курьера в ресторане.`;
    }

    const courierKbd = {
      inline_keyboard: [[
        { text: '📦 Передали курьеру', callback_data: `handed_to_courier_${order.id}` }
      ]]
    };

    if (adminChatId) {
      try {
        await bot.telegram.sendMessage(adminChatId, courierMsg, { parse_mode: 'HTML', reply_markup: courierKbd });
      } catch(e) {}
    }

    const involved = db.prepare(`
      SELECT DISTINCT r.telegram_chat_id
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN restaurants r ON p.restaurant_id = r.id
      WHERE oi.order_id = ?
    `).all(orderId);

    for (const rest of involved) {
      if (!rest.telegram_chat_id || String(rest.telegram_chat_id) === String(adminChatId)) continue;
      try {
        await bot.telegram.sendMessage(rest.telegram_chat_id, courierMsg, { parse_mode: 'HTML', reply_markup: courierKbd });
      } catch (e) {}
    }

    ctx.answerCbQuery('Вы приняли заказ! Ждем вас в ресторане.');
  });

  bot.action(/^handed_to_courier_(\d+)$/, async (ctx) => {
    const orderId = ctx.match[1];
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);

    if (!order) return ctx.answerCbQuery('Заказ не найден');
    if (order.status === 'delivering' || order.status === 'delivered') {
      return ctx.answerCbQuery('Этот заказ уже передан курьеру!');
    }

    db.prepare("UPDATE orders SET status = 'delivering', updated_at = datetime('now') WHERE id = ?").run(orderId);

    try {
      await ctx.editMessageText(
        ctx.callbackQuery.message.text + `\n\n✅ <b>Заказ передан курьеру, в пути клиенту!</b>`,
        { parse_mode: 'HTML' }
      );
    } catch (e) {}

    try {
      const userLang = getUserLanguage(db, order.user_id);
      const ut = getBotT(userLang);
      const now = new Date();
      const etaTime = new Date(now.getTime() + 30 * 60 * 1000);
      const timeStr = etaTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' });

      let msg = `🚗 <b>${ut('status_delivering_title')} — #${order.id}</b>\n\n`;
      msg += `${ut('status_delivering_text')}\n`;
      msg += `🕐 ${ut('courier_eta')} <b>${timeStr}</b>`;

      const keyboard = [
        [{ text: ut('confirm_delivery_btn'), callback_data: `confirm_delivery_${order.id}` }]
      ];

      await bot.telegram.sendMessage(order.user_id, msg, {
        parse_mode: 'HTML',
        reply_markup: { inline_keyboard: keyboard },
      });
    } catch (e) {
      console.error(`Failed to notify user ${order.user_id} about courier:`, e.message);
    }

    ctx.answerCbQuery('Заказ передан курьеру!');
  });

  bot.action(/^confirm_delivery_(\d+)$/, async (ctx) => {
    const orderId = ctx.match[1];
    const userId = ctx.from.id;
    const lang = getUserLanguage(db, userId);
    const t = getBotT(lang);

    const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, String(userId));
    if (!order) {
      return ctx.answerCbQuery(t('order_not_found'), { show_alert: true });
    }

    if (order.status !== 'delivering') {
      return ctx.answerCbQuery(t('order_already_done'), { show_alert: true });
    }

    db.prepare("UPDATE orders SET status = 'delivered', updated_at = datetime('now') WHERE id = ?").run(orderId);

    // Обновить сообщение
    try {
      await ctx.editMessageText(
        ctx.callbackQuery.message.text + `\n\n✅ ${t('delivery_confirmed')}`,
        { parse_mode: 'HTML' }
      );
    } catch (e) {
      console.error('Error updating confirm message:', e.message);
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(String(userId));
    notifyDeliveryConfirmed(order, user || ctx.from).catch(() => {});

    ctx.answerCbQuery(t('order_confirmed_thanks'));
  });
}

export async function notifyNewOrder(order, items, user) {
  if (!bot) return;
  const chatId = getAdminChatId();
  if (!chatId) {
    console.log('No admin chat ID configured. Send any message in the group to auto-detect.');
    return;
  }

  const itemsList = items.map(i =>
    `  • ${i.product_name} x${i.quantity} — ${formatPrice(i.subtotal)}`
  ).join('\n');

  const paymentLabel = order.payment_method === 'cash' ? 'Наличными' : 'Картой';

  let text = `🆕 <b>Новый заказ #${order.id}</b>\n\n`;
  text += `👤 ${escapeHtml(user.first_name || '')} ${escapeHtml(user.last_name || '')}`;
  if (user.username) text += ` (@${escapeHtml(user.username)})`;
  text += `\n📱 ${escapeHtml(order.phone)}\n\n`;

  if (order.recipient_name) {
    text += `🎁 <b>Для другого человека:</b>\n`;
    text += `   ${escapeHtml(order.recipient_name)}, ${escapeHtml(order.recipient_phone)}\n\n`;
  }

  text += `📍 <b>Адрес:</b> ${escapeHtml(order.address_street)}`;
  if (order.address_apartment) text += `, кв. ${escapeHtml(order.address_apartment)}`;
  text += '\n';
  if (order.address_comment) text += `   💬 ${escapeHtml(order.address_comment)}\n`;
  text += '\n';

  text += `🛒 <b>Заказ:</b>\n${itemsList}\n\n`;
  text += `📦 Доставка: ${order.delivery_fee === 0 ? 'Бесплатно' : formatPrice(order.delivery_fee)}\n`;
  text += `💰 <b>Итого: ${formatPrice(order.total)}</b>\n`;
  text += `💳 Оплата: ${paymentLabel}\n`;

  if (order.comment) text += `\n💬 Комментарий: ${escapeHtml(order.comment)}`;

  try {
    if (chatId) {
      await bot.telegram.sendMessage(chatId, text, {
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [[
            { text: '✅ Принять заказ', callback_data: `accept_order_${order.id}` }
          ]]
        }
      });

      if (order.address_latitude && order.address_longitude) {
        await bot.telegram.sendVenue(chatId, order.address_latitude, order.address_longitude,
          `📦 Заказ #${order.id}`,
          order.address_street + (order.address_apartment ? `, кв. ${order.address_apartment}` : '')
        );
      }
    }

    const involved = db.prepare(`
      SELECT DISTINCT r.telegram_chat_id
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN restaurants r ON p.restaurant_id = r.id
      WHERE oi.order_id = ?
    `).all(order.id);

    for (const rest of involved) {
      if (!rest.telegram_chat_id || String(rest.telegram_chat_id) === String(chatId)) continue;
      
      try {
        await bot.telegram.sendMessage(rest.telegram_chat_id, text, {
          parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [[
              { text: '✅ Принять заказ', callback_data: `accept_order_${order.id}` }
            ]]
          }
        });

        if (order.address_latitude && order.address_longitude) {
          await bot.telegram.sendVenue(rest.telegram_chat_id, order.address_latitude, order.address_longitude,
            `📦 Заказ #${order.id}`,
            order.address_street + (order.address_apartment ? `, кв. ${order.address_apartment}` : '')
          );
        }
      } catch (e) {
        console.error('Failed to notify restaurant about new order:', e.message);
      }
    }
  } catch (e) {
    console.error('Failed to send order notification:', e.message);
  }
}

// Отправить уведомление о статусе заказа пользователю
export async function notifyUserOrderStatus(userId, order, status, items) {
  if (!bot) return;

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

  let msg = `${emoji} <b>${title} — #${order.id}</b>\n\n${text}\n`;

  if (status === 'pending' && items && items.length > 0) {
    msg += `\n🛒 <b>${t('order_contents')}:</b>\n`;
    items.forEach(i => { msg += `  • ${i.product_name} x${i.quantity} — ${formatPrice(i.subtotal)}\n`; });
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
    await bot.telegram.sendMessage(userId, msg, {
      parse_mode: 'HTML',
      reply_markup: keyboard.length > 0 ? { inline_keyboard: keyboard } : undefined,
    });
  } catch (e) {
    console.error(`Failed to notify user ${userId} about order #${order.id}:`, e.message);
  }
}

export async function notifyDeliveryConfirmed(order, user) {
  if (!bot) return;
  const chatId = getAdminChatId();
  if (!chatId) return;

  const name = `${user.first_name || ''} ${user.last_name || ''}`.trim();
  const text = `✅ <b>Заказ #${order.id} — доставлен!</b>\n\n` +
    `👤 ${name} подтвердил получение заказа.\n` +
    `💰 Сумма: ${formatPrice(order.total)}`;

  try {
    await bot.telegram.sendMessage(chatId, text, { parse_mode: 'HTML' });
  } catch (e) {
    console.error('Failed to send delivery confirmation:', e.message);
  }
}

export default bot;
