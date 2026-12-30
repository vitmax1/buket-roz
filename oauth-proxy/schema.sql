CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id INTEGER NOT NULL,
  client_name TEXT NOT NULL,
  body TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'не оплачено',
  paid_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_messages (
  order_id INTEGER NOT NULL,
  admin_chat_id TEXT NOT NULL,
  message_id INTEGER NOT NULL,
  PRIMARY KEY (order_id, admin_chat_id)
);
