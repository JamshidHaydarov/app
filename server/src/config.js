import 'dotenv/config';

export default {
  PORT: process.env.PORT || 3001,
  BOT_TOKEN: process.env.BOT_TOKEN || '',
  CLIENT_BOT_TOKEN: process.env.CLIENT_BOT_TOKEN || '',
  PAYMENT_PROVIDER_TOKEN: process.env.PAYMENT_PROVIDER_TOKEN || '',
  WEBAPP_URL: process.env.WEBAPP_URL || 'http://localhost:5173',
  ADMIN_CHAT_ID: process.env.ADMIN_CHAT_ID || '',
  ADMIN_USER_IDS: (process.env.ADMIN_USER_IDS || '').split(',').map(id => id.trim()).filter(Boolean),
  SUPPORT_PHONE: process.env.SUPPORT_PHONE || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
};
