-- Категории
INSERT OR REPLACE INTO categories (id, name, name_uz, name_en, icon, image_url, sort_order) VALUES
(1, 'Пицца', 'Pitsa', 'Pizza', '🍕', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=200&fit=crop', 1),
(2, 'Бургеры', 'Burgerlar', 'Burgers', '🍔', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop', 2),
(3, 'Суши', 'Sushi', 'Sushi', '🍣', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=200&h=200&fit=crop', 3),
(4, 'Салаты', 'Salatlar', 'Salads', '🥗', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&h=200&fit=crop', 4),
(5, 'Напитки', 'Ichimliklar', 'Drinks', '🥤', 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200&h=200&fit=crop', 5),
(6, 'Десерты', 'Shirinliklar', 'Desserts', '🍰', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=200&fit=crop', 6),
(7, 'Супы', 'Sho''rvalar', 'Soups', '🍲', 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=200&h=200&fit=crop', 7),
(8, 'Шаурма', 'Shaurma', 'Shawarma', '🌯', 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=200&h=200&fit=crop', 8),
(9, 'Узбекская кухня', 'O''zbek taomlari', 'Uzbek cuisine', '🍛', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=200&h=200&fit=crop', 9),
(10, 'Выпечка и кофе', 'Pishiriqlar va qahva', 'Pastries & Coffee', '☕', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200&h=200&fit=crop', 10);

-- Рестораны
INSERT OR REPLACE INTO restaurants (id, name, description, cuisine_type, image_url, rating, delivery_time, sort_order) VALUES
(1, 'Nurafshon', 'Лучшие блюда узбекской национальной кухни', 'uzbek', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=250&fit=crop', 4.8, '35-50 мин', 1),
(2, 'Fayz', 'Аутентичная узбекская кухня с душой', 'uzbek', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=250&fit=crop', 4.7, '40-55 мин', 2),
(3, 'Gijduvon', 'Традиционная узбекская кухня', 'uzbek', 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400&h=250&fit=crop', 4.6, '35-50 мин', 3),
(4, 'Fusion', 'Суши и роллы премиум качества', 'sushi', 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=400&h=250&fit=crop', 4.9, '30-45 мин', 4),
(5, 'Roll & Go', 'Быстрые и свежие суши на каждый день', 'sushi', 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400&h=250&fit=crop', 4.5, '25-40 мин', 5),
(6, 'Belissimo', 'Итальянская пицца и бургеры', 'pizza', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=250&fit=crop', 4.7, '30-45 мин', 6),
(7, 'Sofia', 'Кондитерская и кофейня', 'confectionery', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=250&fit=crop', 4.8, '20-35 мин', 7);

-- ========== ПРОДУКТЫ ==========

-- Belissimo (restaurant_id=6): Пицца
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(1, 1, 6, 'Маргарита', 'Томатный соус, моцарелла, свежий базилик', 4500000, NULL, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop', '450г', 850, 1),
(2, 1, 6, 'Пепперони', 'Томатный соус, моцарелла, пепперони', 5200000, NULL, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&h=300&fit=crop', '480г', 950, 1),
(3, 1, 6, 'Четыре сыра', 'Моцарелла, пармезан, горгонзола, эмменталь', 5800000, 6500000, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop', '470г', 920, 0),
(4, 1, 6, 'Гавайская', 'Томатный соус, моцарелла, ветчина, ананас', 5000000, NULL, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop', '500г', 880, 0),
(5, 1, 6, 'Мясная', 'Томатный соус, моцарелла, говядина, курица, бекон', 6200000, NULL, 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=400&h=300&fit=crop', '550г', 1050, 1);

-- Belissimo (restaurant_id=6): Бургеры
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(6, 2, 6, 'Классический бургер', 'Говяжья котлета, салат, томат, маринованные огурцы, соус', 3500000, NULL, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop', '320г', 650, 1),
(7, 2, 6, 'Чизбургер', 'Говяжья котлета, двойной чеддер, соус, маринованные огурцы', 3800000, NULL, 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&h=300&fit=crop', '350г', 720, 1),
(8, 2, 6, 'Двойной бургер', 'Две говяжьи котлеты, чеддер, бекон, BBQ соус', 5500000, NULL, 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&h=300&fit=crop', '480г', 980, 0),
(9, 2, 6, 'Чикен бургер', 'Куриное филе в панировке, салат, майонез', 3200000, NULL, 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400&h=300&fit=crop', '300г', 580, 0);

-- Fusion (restaurant_id=4): Суши
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(10, 3, 4, 'Филадельфия', 'Лосось, сливочный сыр, огурец, авокадо', 5800000, NULL, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop', '280г', 420, 1),
(11, 3, 4, 'Калифорния', 'Краб, авокадо, огурец, тобико', 4800000, NULL, 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400&h=300&fit=crop', '260г', 380, 0),
(12, 3, 4, 'Дракон', 'Угорь, авокадо, огурец, унаги соус', 6500000, NULL, 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&h=300&fit=crop', '300г', 460, 1),
(13, 3, 4, 'Сет Микс', '24 шт: Филадельфия, Калифорния, Дракон', 14500000, 17100000, 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=400&h=300&fit=crop', '750г', 1200, 0);

-- Nurafshon (restaurant_id=1): Салаты и напитки
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(14, 4, 1, 'Цезарь с курицей', 'Куриное филе, романо, пармезан, гренки, соус цезарь', 3800000, NULL, 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&h=300&fit=crop', '280г', 380, 1),
(15, 4, 1, 'Греческий', 'Томаты, огурцы, маслины, фета, оливковое масло', 3200000, NULL, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop', '250г', 280, 0),
(16, 4, 1, 'Тёплый с говядиной', 'Говядина, микс салатов, томаты черри, бальзамик', 4500000, NULL, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', '300г', 420, 0);

INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(17, 5, 1, 'Кока-Кола', 'Классическая Coca-Cola', 800000, NULL, 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400&h=300&fit=crop', '0.5л', 210, 0),
(18, 5, 1, 'Свежевыжатый апельсин', 'Натуральный апельсиновый сок', 2200000, NULL, 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=300&fit=crop', '0.3л', 140, 0),
(19, 5, 1, 'Лимонад домашний', 'Лимон, мята, сахарный сироп', 1500000, NULL, 'https://images.unsplash.com/photo-1523371054106-bbf80586c38c?w=400&h=300&fit=crop', '0.4л', 160, 1),
(20, 5, 1, 'Зелёный чай', 'Китайский зелёный чай с жасмином', 1000000, NULL, 'https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&h=300&fit=crop', '0.4л', 5, 0);

-- Sofia (restaurant_id=7): Десерты (существующие)
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(21, 6, 7, 'Тирамису', 'Классический итальянский десерт с маскарпоне', 3200000, NULL, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=300&fit=crop', '180г', 450, 1),
(22, 6, 7, 'Чизкейк', 'Нью-Йоркский чизкейк с ягодным соусом', 2800000, NULL, 'https://images.unsplash.com/photo-1524351199432-d330b3fa18b3?w=400&h=300&fit=crop', '160г', 380, 0),
(23, 6, 7, 'Шоколадный фондан', 'Горячий шоколадный кекс с жидким центром', 3000000, NULL, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop', '150г', 420, 0);

-- Gijduvon (restaurant_id=3): Супы (существующие)
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(24, 7, 3, 'Том Ям', 'Тайский острый суп с креветками и кокосовым молоком', 4200000, NULL, 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=400&h=300&fit=crop', '350мл', 280, 1),
(25, 7, 3, 'Борщ', 'Классический борщ со сметаной и зеленью', 2800000, NULL, 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop', '400мл', 320, 0),
(26, 7, 3, 'Крем-суп грибной', 'Нежный крем-суп из шампиньонов с гренками', 2500000, NULL, 'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?w=400&h=300&fit=crop', '350мл', 240, 0);

-- Fayz (restaurant_id=2): Шаурма (существующие)
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(27, 8, 2, 'Шаурма классика', 'Куриное филе, овощи, чесночный соус, лаваш', 2800000, NULL, 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=400&h=300&fit=crop', '380г', 580, 1),
(28, 8, 2, 'Шаурма говяжья', 'Говядина, овощи, острый соус, лаваш', 3500000, NULL, 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400&h=300&fit=crop', '400г', 640, 0),
(29, 8, 2, 'Шаурма сырная', 'Курица, моцарелла, овощи, сырный соус', 3200000, NULL, 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=400&h=300&fit=crop', '400г', 620, 0);

-- ========== НОВЫЕ БЛЮДА ==========

-- Nurafshon (restaurant_id=1): Узбекская кухня
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(30, 9, 1, 'Плов по-фергански', 'Рис девзира, баранина, морковь, нут, зира, барбарис', 3500000, NULL, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', '400г', 680, 1),
(31, 9, 1, 'Шашлык из баранины', 'Маринованная баранина на мангале, лук, зелень', 4200000, NULL, 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400&h=300&fit=crop', '300г', 520, 1),
(32, 9, 1, 'Манты', 'Рубленая баранина с луком в тесте на пару, 4 шт', 2800000, NULL, 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=400&h=300&fit=crop', '320г', 480, 0),
(33, 9, 1, 'Лагман', 'Домашняя лапша с бараниной и овощами в бульоне', 3000000, NULL, 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&h=300&fit=crop', '450мл', 420, 1),
(34, 9, 1, 'Самса с бараниной', 'Слоёное тесто с рубленой бараниной и луком, 2 шт', 2000000, NULL, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', '250г', 380, 0),
(35, 7, 1, 'Шурпа', 'Наваристый суп из баранины с картофелем и овощами', 2800000, NULL, 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop', '450мл', 360, 0);

-- Fayz (restaurant_id=2): Узбекская кухня
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(36, 9, 2, 'Плов Бухарский', 'Рис, баранина, изюм, нут, морковь, специи', 3800000, NULL, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', '400г', 700, 1),
(37, 9, 2, 'Казан-кабоб', 'Баранина с картофелем, томлёные в казане', 4500000, NULL, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop', '380г', 580, 0),
(38, 9, 2, 'Чучвара', 'Мелкие пельмени с бараниной в бульоне', 2500000, NULL, 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?w=400&h=300&fit=crop', '400мл', 350, 0),
(39, 9, 2, 'Шашлык из курицы', 'Куриное филе на мангале, лаваш, овощи', 3000000, NULL, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop', '280г', 380, 1),
(40, 9, 2, 'Тандыр нон', 'Свежеиспечённая лепёшка из тандыра', 800000, NULL, 'https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&h=300&fit=crop', '250г', 280, 0),
(41, 4, 2, 'Ачичук', 'Узбекский салат из помидоров, лука и острого перца', 1500000, NULL, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop', '200г', 80, 0);

-- Gijduvon (restaurant_id=3): Узбекская кухня
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(42, 9, 3, 'Плов Самаркандский', 'Рис, баранина, морковь, нут, айва, зира', 3600000, NULL, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', '400г', 690, 1),
(43, 9, 3, 'Тандыр-кабоб', 'Баранина запечённая в тандыре, подаётся с луком', 5000000, NULL, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop', '350г', 520, 1),
(44, 9, 3, 'Ханум', 'Рулет из теста с начинкой из мяса и тыквы, на пару', 2800000, NULL, 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=400&h=300&fit=crop', '300г', 420, 0),
(45, 9, 3, 'Нарын', 'Тонко нарезанное тесто с кониной и бульоном', 3500000, NULL, 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&h=300&fit=crop', '350г', 450, 0),
(46, 9, 3, 'Дымлама', 'Тушёная баранина с картофелем, капустой и овощами', 3200000, NULL, 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=400&h=300&fit=crop', '450г', 480, 0),
(47, 9, 3, 'Самса с тыквой', 'Слоёная самса с тыквенной начинкой, 2 шт', 1500000, NULL, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', '220г', 320, 0);

-- Roll & Go (restaurant_id=5): Суши
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(48, 3, 5, 'Ролл с лососем', 'Лосось, рис, нори, васаби', 4200000, NULL, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop', '220г', 320, 1),
(49, 3, 5, 'Ролл Темпура', 'Креветка в темпуре, авокадо, унаги соус', 4800000, NULL, 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&h=300&fit=crop', '260г', 410, 0),
(50, 3, 5, 'Сет Начинающий', '16 шт: Лосось ролл, Темпура, Калифорния', 9500000, 11000000, 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=400&h=300&fit=crop', '480г', 840, 1);

-- Sofia (restaurant_id=7): Выпечка и кофе + десерты
INSERT OR REPLACE INTO products (id, category_id, restaurant_id, name, description, price, old_price, image_url, weight, calories, is_popular) VALUES
(51, 10, 7, 'Капучино', 'Классический капучино с нежной молочной пенкой', 1800000, NULL, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=300&fit=crop', '0.3л', 120, 1),
(52, 10, 7, 'Латте', 'Мягкий кофе с большим количеством молока', 2000000, NULL, 'https://images.unsplash.com/photo-1561882468-9110e0e0eb3a?w=400&h=300&fit=crop', '0.35л', 150, 0),
(53, 10, 7, 'Американо', 'Крепкий чёрный кофе', 1500000, NULL, 'https://images.unsplash.com/photo-1551030173-122aabc4489c?w=400&h=300&fit=crop', '0.25л', 5, 0),
(54, 10, 7, 'Раф кофе', 'Сливочный кофе с ванильным сахаром', 2200000, NULL, 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=400&h=300&fit=crop', '0.3л', 180, 1),
(55, 6, 7, 'Наполеон', 'Слоёный торт с заварным кремом', 2500000, NULL, 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=300&fit=crop', '180г', 420, 0),
(56, 6, 7, 'Медовик', 'Нежный медовый торт со сметанным кремом', 2800000, NULL, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=300&fit=crop', '200г', 380, 1),
(57, 10, 7, 'Круассан с шоколадом', 'Свежий круассан с шоколадной начинкой', 1800000, NULL, 'https://images.unsplash.com/photo-1555507036-ab1f4038024a?w=400&h=300&fit=crop', '120г', 340, 0),
(58, 10, 7, 'Эклер ванильный', 'Заварной эклер с ванильным кремом', 1500000, NULL, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop', '100г', 260, 0),
(59, 10, 7, 'Чизкейк Сан-Себастьян', 'Баскский чизкейк с карамельной корочкой', 3200000, NULL, 'https://images.unsplash.com/photo-1524351199432-d330b3fa18b3?w=400&h=300&fit=crop', '170г', 400, 1);
