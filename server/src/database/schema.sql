CREATE TABLE IF NOT EXISTS users (
    id                INTEGER PRIMARY KEY,
    first_name        TEXT NOT NULL,
    last_name         TEXT DEFAULT '',
    username          TEXT DEFAULT '',
    phone             TEXT DEFAULT '',
    language_code     TEXT DEFAULT 'ru',
    photo_url         TEXT DEFAULT '',
    is_registered     INTEGER DEFAULT 0,
    created_at        TEXT DEFAULT (datetime('now')),
    updated_at        TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS addresses (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    label             TEXT DEFAULT 'Дом',
    street            TEXT NOT NULL,
    apartment         TEXT DEFAULT '',
    city              TEXT NOT NULL DEFAULT 'Ташкент',
    comment           TEXT DEFAULT '',
    latitude          REAL,
    longitude         REAL,
    is_default        INTEGER DEFAULT 0,
    created_at        TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS categories (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    name              TEXT NOT NULL,
    name_uz           TEXT DEFAULT '',
    name_en           TEXT DEFAULT '',
    icon              TEXT DEFAULT '',
    image_url         TEXT DEFAULT '',
    sort_order        INTEGER DEFAULT 0,
    is_active         INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS restaurants (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    name              TEXT NOT NULL,
    name_uz           TEXT DEFAULT '',
    name_en           TEXT DEFAULT '',
    description       TEXT DEFAULT '',
    description_uz    TEXT DEFAULT '',
    description_en    TEXT DEFAULT '',
    cuisine_type      TEXT DEFAULT '',
    image_url         TEXT DEFAULT '',
    logo_url          TEXT DEFAULT '',
    rating            REAL DEFAULT 4.5,
    delivery_time     TEXT DEFAULT '30-45 мин',
    min_order         INTEGER DEFAULT 0,
    is_active         INTEGER DEFAULT 1,
    sort_order        INTEGER DEFAULT 0,
    created_at        TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id       INTEGER NOT NULL REFERENCES categories(id),
    restaurant_id     INTEGER REFERENCES restaurants(id),
    name              TEXT NOT NULL,
    name_uz           TEXT DEFAULT '',
    name_en           TEXT DEFAULT '',
    description       TEXT DEFAULT '',
    description_uz    TEXT DEFAULT '',
    description_en    TEXT DEFAULT '',
    price             INTEGER NOT NULL,
    old_price         INTEGER,
    image_url         TEXT DEFAULT '',
    weight            TEXT DEFAULT '',
    calories          INTEGER,
    is_popular        INTEGER DEFAULT 0,
    is_available      INTEGER DEFAULT 1,
    created_at        TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    status            TEXT NOT NULL DEFAULT 'pending',
    address_street    TEXT NOT NULL,
    address_apartment TEXT DEFAULT '',
    address_city      TEXT DEFAULT 'Ташкент',
    address_comment   TEXT DEFAULT '',
    subtotal          INTEGER NOT NULL,
    delivery_fee      INTEGER NOT NULL DEFAULT 0,
    total             INTEGER NOT NULL,
    payment_method    TEXT DEFAULT 'cash',
    payment_status    TEXT DEFAULT 'pending',
    telegram_payment_charge_id TEXT,
    phone             TEXT DEFAULT '',
    recipient_name    TEXT DEFAULT '',
    recipient_phone   TEXT DEFAULT '',
    address_latitude  REAL,
    address_longitude REAL,
    comment           TEXT DEFAULT '',
    estimated_delivery TEXT,
    created_at        TEXT DEFAULT (datetime('now')),
    updated_at        TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id          INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id        INTEGER NOT NULL REFERENCES products(id),
    product_name      TEXT NOT NULL,
    product_price     INTEGER NOT NULL,
    quantity          INTEGER NOT NULL DEFAULT 1,
    subtotal          INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS cart_items (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    product_id        INTEGER NOT NULL REFERENCES products(id),
    quantity          INTEGER NOT NULL DEFAULT 1,
    created_at        TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, product_id)
);

CREATE TABLE IF NOT EXISTS favorites (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    product_id        INTEGER NOT NULL REFERENCES products(id),
    created_at        TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, product_id)
);

CREATE TABLE IF NOT EXISTS bot_subscribers (
    user_id           INTEGER PRIMARY KEY,
    first_name        TEXT DEFAULT '',
    username          TEXT DEFAULT '',
    subscribed_at     TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS restaurant_admins (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           TEXT NOT NULL,
    restaurant_id     INTEGER NOT NULL REFERENCES restaurants(id),
    created_at        TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, restaurant_id)
);

CREATE TABLE IF NOT EXISTS order_restaurant_status (
    order_id          INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    restaurant_id     INTEGER NOT NULL REFERENCES restaurants(id),
    is_ready          INTEGER DEFAULT 0,
    PRIMARY KEY (order_id, restaurant_id)
);

CREATE TABLE IF NOT EXISTS reviews (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    product_id        INTEGER NOT NULL REFERENCES products(id),
    order_id          INTEGER REFERENCES orders(id),
    rating            INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    text              TEXT DEFAULT '',
    created_at        TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, product_id, order_id)
);
