import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import config from './config.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import db, { initDb } from './database/db.js';
import bot from './bot/index.js';
import clientBot from './bot/clientBot.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function start() {
  await initDb();
  console.log('Database initialized');


  try { db.exec('ALTER TABLE orders ADD COLUMN courier_name TEXT DEFAULT ""'); } catch {}
  try { db.exec('ALTER TABLE restaurants ADD COLUMN telegram_chat_id TEXT DEFAULT ""'); } catch {}
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS order_restaurant_status (
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
      is_ready INTEGER DEFAULT 0,
      PRIMARY KEY (order_id, restaurant_id)
    )`);
  } catch {}


  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api', routes);


  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });

  app.use(errorHandler);

  app.listen(config.PORT, () => {
    console.log(`Server running on port ${config.PORT}`);
  });

  if (bot) {
    bot.launch()
      .catch((err) => {
        console.error('Admin bot not started:', err.message);
      });
    console.log('Telegram admin bot launched');
  }

  if (clientBot) {
    clientBot.launch()
      .catch((err) => {
        console.error('Client bot not started:', err.message);
      });
    console.log('Telegram client bot launched');
  }

  process.once('SIGINT', () => {
    if (bot) bot.stop('SIGINT');
    if (clientBot) clientBot.stop('SIGINT');
  });
  process.once('SIGTERM', () => {
    if (bot) bot.stop('SIGTERM');
    if (clientBot) clientBot.stop('SIGTERM');
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
