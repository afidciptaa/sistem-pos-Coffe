const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const initSqlJs = require('sql.js');

const MAX_IMAGE_BASE64_LEN = Math.ceil(2 * 1024 * 1024 * 1.38) + 128;

function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPin(pin, stored) {
  if (!stored || typeof stored !== 'string') return false;
  if (!stored.includes(':')) {
    return String(pin) === stored;
  }
  const [salt, expectedHex] = stored.split(':');
  const actualBuf = crypto.scryptSync(String(pin), salt, 32);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

let SQL = null;
let db = null;
let dbFilePath = '';

function persist() {
  if (!db || !dbFilePath) return;
  const data = db.export();
  fs.writeFileSync(dbFilePath, Buffer.from(data));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function nowTime() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
}

function createSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      pin TEXT NOT NULL,
      role TEXT NOT NULL,
      display_name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ingredients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      stock REAL NOT NULL,
      max_stock REAL NOT NULL,
      min_stock REAL NOT NULL,
      unit TEXT NOT NULL,
      restock_qty REAL NOT NULL,
      restock_cost INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      is_drink INTEGER NOT NULL DEFAULT 1,
      image_data TEXT DEFAULT '',
      recipe_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      queue TEXT NOT NULL,
      time_label TEXT NOT NULL,
      created_at TEXT NOT NULL,
      order_type TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      tax INTEGER NOT NULL,
      total INTEGER NOT NULL,
      status TEXT NOT NULL,
      cashier_name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transaction_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      qty INTEGER NOT NULL,
      unit_price INTEGER NOT NULL,
      modifiers TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS finance_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      time_label TEXT NOT NULL,
      created_at TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      amount INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stock_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      time_label TEXT NOT NULL,
      created_at TEXT NOT NULL,
      type TEXT NOT NULL,
      ref TEXT NOT NULL,
      detail TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tx_created ON transactions(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ledger_created ON finance_ledger(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_logs_created ON stock_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_tx_items_trx ON transaction_items(transaction_id);
  `);
}

function seedIfEmpty() {
  const userCount = queryOne('SELECT COUNT(*) AS cnt FROM users');
  if (userCount && userCount.cnt > 0) return;

  db.run('BEGIN TRANSACTION');
  try {
    const users = [
      ['raka', '1234', 'Kasir', 'Raka Pratama'],
      ['budi', '1234', 'Owner', 'Budi Santoso']
    ];
    users.forEach(([u, p, r, d]) => {
      db.run('INSERT INTO users (username, pin, role, display_name) VALUES (?, ?, ?, ?)', [u, hashPin(p), r, d]);
    });

    const settings = [
      ['shop_name', 'KopiKita'],
      ['tax_rate', '10'],
      ['auto_sticker', '1'],
      ['queue_counter', '3']
    ];
    settings.forEach(([k, v]) => {
      db.run('INSERT INTO settings (key, value) VALUES (?, ?)', [k, v]);
    });

    const ingredients = [
      ['ing_beans', 'Biji Kopi Arabika', 1000, 1200, 250, 'gram', 500, 95000],
      ['ing_milk', 'Susu Fresh Milk', 3000, 4000, 800, 'ml', 2000, 42000],
      ['ing_oat', 'Susu Oat Milk', 1000, 1500, 300, 'ml', 1000, 45000],
      ['ing_aren', 'Gula Aren Cair', 800, 1000, 200, 'ml', 500, 25000],
      ['ing_matcha', 'Bubuk Matcha', 250, 400, 60, 'gram', 200, 85000],
      ['ing_cup_r', 'Cup + Lid (Regular)', 60, 100, 15, 'pcs', 50, 35000],
      ['ing_cup_l', 'Cup + Lid (Large)', 40, 100, 10, 'pcs', 50, 42000],
      ['ing_croissant', 'Butter Croissant', 3, 24, 4, 'pcs', 12, 120000]
    ];
    ingredients.forEach((row) => {
      db.run(
        'INSERT INTO ingredients (id, name, stock, max_stock, min_stock, unit, restock_qty, restock_cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        row
      );
    });

    const products = [
      ['m1', 'Espresso', 'Coffee', 18000, 1, '', JSON.stringify({ ing_beans: 18 })],
      ['m2', 'Kopi Susu Aren', 'Coffee', 22000, 1, '', JSON.stringify({ ing_beans: 18, ing_milk: 140, ing_aren: 20 })],
      ['m3', 'Caffe Latte', 'Coffee', 25000, 1, '', JSON.stringify({ ing_beans: 18, ing_milk: 180 })],
      ['m4', 'V60 Manual Brew', 'Manual Brew', 28000, 1, '', JSON.stringify({ ing_beans: 15 })],
      ['m5', 'Matcha Latte', 'Non-Coffee', 26000, 1, '', JSON.stringify({ ing_matcha: 12, ing_milk: 180 })],
      ['m6', 'Butter Croissant', 'Pastry & Snack', 22000, 0, '', JSON.stringify({ ing_croissant: 1 })]
    ];
    products.forEach((row) => {
      db.run(
        'INSERT INTO products (id, name, category, price, is_drink, image_data, recipe_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
        row
      );
    });

    const nowIso = new Date().toISOString();
    db.run(
      'INSERT INTO transactions (id, queue, time_label, created_at, order_type, payment_method, subtotal, tax, total, status, cashier_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['TRX-1041', 'A-001', '09:15', nowIso, 'Dine In', 'QRIS', 44000, 4400, 48400, 'Selesai', 'Raka']
    );
    db.run(
      'INSERT INTO transaction_items (transaction_id, product_id, product_name, qty, unit_price, modifiers) VALUES (?, ?, ?, ?, ?, ?)',
      ['TRX-1041', 'm2', 'Kopi Susu Aren', 2, 22000, 'Regular, Normal Ice, Less Sugar']
    );

    db.run(
      'INSERT INTO transactions (id, queue, time_label, created_at, order_type, payment_method, subtotal, tax, total, status, cashier_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['TRX-1042', 'A-002', '10:02', nowIso, 'Take Away', 'Tunai', 30000, 3000, 33000, 'Diproses', 'Raka']
    );
    db.run(
      'INSERT INTO transaction_items (transaction_id, product_id, product_name, qty, unit_price, modifiers) VALUES (?, ?, ?, ?, ?, ?)',
      ['TRX-1042', 'm3', 'Caffe Latte', 1, 30000, 'Large, Normal Ice, Oat Milk']
    );

    db.run(
      'INSERT INTO finance_ledger (time_label, created_at, type, category, description, amount) VALUES (?, ?, ?, ?, ?, ?)',
      ['08:10', nowIso, 'out', 'Operasional', 'Beli Es Batu Kristal 2 Pack', 30000]
    );
    db.run(
      'INSERT INTO finance_ledger (time_label, created_at, type, category, description, amount) VALUES (?, ?, ?, ?, ?, ?)',
      ['09:15', nowIso, 'in', 'Penjualan POS', 'A-001 / TRX-1041 (QRIS)', 48400]
    );
    db.run(
      'INSERT INTO finance_ledger (time_label, created_at, type, category, description, amount) VALUES (?, ?, ?, ?, ?, ?)',
      ['10:02', nowIso, 'in', 'Penjualan POS', 'A-002 / TRX-1042 (Tunai)', 33000]
    );

    db.run(
      'INSERT INTO stock_logs (time_label, created_at, type, ref, detail) VALUES (?, ?, ?, ?, ?)',
      ['09:15', nowIso, 'out', 'A-001', 'Biji Kopi Arabika -36g, Susu Fresh Milk -280ml, Gula Aren Cair -28ml, Cup + Lid (Regular) -2pcs']
    );
    db.run(
      'INSERT INTO stock_logs (time_label, created_at, type, ref, detail) VALUES (?, ?, ?, ?, ?)',
      ['10:02', nowIso, 'out', 'A-002', 'Biji Kopi Arabika -24g, Susu Oat Milk -230ml, Cup + Lid (Large) -1pcs']
    );

    db.run('COMMIT');
    persist();
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
}

async function initDatabase(userDataPath) {
  dbFilePath = path.join(userDataPath, 'kopikita_pos.db');
  SQL = await initSqlJs();

  if (fs.existsSync(dbFilePath)) {
    const fileBuffer = fs.readFileSync(dbFilePath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  createSchema();
  seedIfEmpty();
  db.run("UPDATE users SET username = 'budi', display_name = 'Budi Santoso' WHERE username = 'afid'");
  if (db.getRowsModified() > 0) persist();
  return dbFilePath;
}

function getAllState() {
  const settingsRows = queryAll('SELECT key, value FROM settings');
  const settings = {};
  settingsRows.forEach((r) => {
    settings[r.key] = r.value;
  });

  const ingredients = queryAll('SELECT * FROM ingredients ORDER BY name ASC').map((i) => ({
    id: i.id,
    name: i.name,
    stock: i.stock,
    maxStock: i.max_stock,
    minStock: i.min_stock,
    unit: i.unit,
    restockQty: i.restock_qty,
    restockCost: i.restock_cost
  }));

  const products = queryAll('SELECT * FROM products').map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    isDrink: Boolean(p.is_drink),
    image: p.image_data || '',
    recipe: JSON.parse(p.recipe_json || '{}')
  }));

  const transactions = queryAll('SELECT * FROM transactions ORDER BY rowid DESC').map((t) => {
    const items = queryAll('SELECT * FROM transaction_items WHERE transaction_id = ?', [t.id]).map((it) => ({
      productId: it.product_id,
      name: it.product_name,
      qty: it.qty,
      price: it.unit_price,
      modifiers: it.modifiers
    }));
    return {
      id: t.id,
      queue: t.queue,
      time: t.time_label,
      orderType: t.order_type,
      paymentMethod: t.payment_method,
      subtotal: t.subtotal,
      tax: t.tax,
      total: t.total,
      status: t.status,
      cashierName: t.cashier_name,
      items
    };
  });

  const ledger = queryAll('SELECT * FROM finance_ledger ORDER BY id DESC').map((l) => ({
    id: l.id,
    time: l.time_label,
    type: l.type,
    category: l.category,
    desc: l.description,
    amount: l.amount
  }));

  const stockLogs = queryAll('SELECT * FROM stock_logs ORDER BY id DESC LIMIT 100').map((s) => ({
    id: s.id,
    time: s.time_label,
    type: s.type,
    ref: s.ref,
    detail: s.detail
  }));

  const users = queryAll('SELECT id, username, role, display_name FROM users');

  return {
    dbFilePath,
    settings: {
      shopName: settings.shop_name || 'KopiKita',
      taxRate: Number(settings.tax_rate || 10),
      autoSticker: settings.auto_sticker !== '0',
      queueCounter: Number(settings.queue_counter || 1)
    },
    ingredients,
    products,
    transactions,
    ledger,
    stockLogs,
    users
  };
}

function loginUser({ username, pin, role }) {
  const user = queryOne(
    'SELECT id, username, pin, role, display_name FROM users WHERE LOWER(username) = LOWER(?) AND role = ?',
    [username, role]
  );
  if (!user || !verifyPin(pin, user.pin)) {
    return { ok: false, error: 'Username, PIN, atau peran tidak cocok.' };
  }
  return {
    ok: true,
    user: { id: user.id, username: user.username, role: user.role, display_name: user.display_name }
  };
}

function processOrder({ cart, orderType, paymentMethod, cashierName }) {
  if (!Array.isArray(cart) || cart.length === 0) {
    return { ok: false, error: 'Keranjang kosong.' };
  }

  const totalDeductions = {};
  cart.forEach((c) => {
    Object.entries(c.bom || {}).forEach(([ingId, amt]) => {
      totalDeductions[ingId] = (totalDeductions[ingId] || 0) + amt * c.qty;
    });
  });

  for (const [ingId, need] of Object.entries(totalDeductions)) {
    const ing = queryOne('SELECT name, stock, unit FROM ingredients WHERE id = ?', [ingId]);
    if (ing && ing.stock < need) {
      return {
        ok: false,
        error: `${ing.name} tersisa ${ing.stock} ${ing.unit}, butuh ${need} ${ing.unit}.`
      };
    }
  }

  const taxSetting = queryOne("SELECT value FROM settings WHERE key = 'tax_rate'");
  const queueSetting = queryOne("SELECT value FROM settings WHERE key = 'queue_counter'");
  const taxRate = Number(taxSetting ? taxSetting.value : 10);
  const queueNum = Number(queueSetting ? queueSetting.value : 1);
  const queue = 'A-' + String(queueNum).padStart(3, '0');
  const trxCount = queryOne('SELECT COUNT(*) AS cnt FROM transactions');
  const trxId = 'TRX-' + (1041 + (trxCount ? trxCount.cnt : 0));
  const time = nowTime();
  const nowIso = new Date().toISOString();

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const tax = Math.round(subtotal * (taxRate / 100));
  const total = subtotal + tax;

  db.run('BEGIN TRANSACTION');
  try {
    const logParts = [];
    Object.entries(totalDeductions).forEach(([ingId, need]) => {
      const ing = queryOne('SELECT name, unit FROM ingredients WHERE id = ?', [ingId]);
      if (ing) {
        db.run('UPDATE ingredients SET stock = MAX(0, stock - ?) WHERE id = ?', [need, ingId]);
        logParts.push(`${ing.name} -${need}${ing.unit}`);
      }
    });

    db.run(
      'INSERT INTO transactions (id, queue, time_label, created_at, order_type, payment_method, subtotal, tax, total, status, cashier_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [trxId, queue, time, nowIso, orderType, paymentMethod, subtotal, tax, total, 'Diproses', cashierName || 'Kasir']
    );

    cart.forEach((c) => {
      db.run(
        'INSERT INTO transaction_items (transaction_id, product_id, product_name, qty, unit_price, modifiers) VALUES (?, ?, ?, ?, ?, ?)',
        [trxId, c.id, c.name, c.qty, c.price, c.modifiers]
      );
    });

    db.run(
      'INSERT INTO finance_ledger (time_label, created_at, type, category, description, amount) VALUES (?, ?, ?, ?, ?, ?)',
      [time, nowIso, 'in', 'Penjualan POS', `${queue} / ${trxId} (${paymentMethod})`, total]
    );

    db.run(
      'INSERT INTO stock_logs (time_label, created_at, type, ref, detail) VALUES (?, ?, ?, ?, ?)',
      [time, nowIso, 'out', queue, logParts.join(', ')]
    );

    db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('queue_counter', ?)", [String(queueNum + 1)]);
    db.run('COMMIT');
    persist();
    return { ok: true, trxId, queue, total, logPartsCount: logParts.length, state: getAllState() };
  } catch (err) {
    db.run('ROLLBACK');
    return { ok: false, error: err.message };
  }
}

function markOrderDone(trxId) {
  db.run("UPDATE transactions SET status = 'Selesai' WHERE id = ?", [trxId]);
  persist();
  return { ok: true, state: getAllState() };
}

function addExpense({ category, desc, amount }) {
  const time = nowTime();
  const nowIso = new Date().toISOString();
  db.run(
    'INSERT INTO finance_ledger (time_label, created_at, type, category, description, amount) VALUES (?, ?, ?, ?, ?, ?)',
    [time, nowIso, 'out', category, desc, Number(amount)]
  );
  persist();
  return { ok: true, state: getAllState() };
}

function restockIngredient(payload) {
  const ingId = typeof payload === 'string' ? payload : payload.ingId;
  const ing = queryOne('SELECT * FROM ingredients WHERE id = ?', [ingId]);
  if (!ing) return { ok: false, error: 'Bahan tidak ditemukan.' };

  const qty = typeof payload === 'object' && Number(payload.qty) > 0 ? Number(payload.qty) : ing.restock_qty;
  const cost = typeof payload === 'object' && payload.cost !== undefined && payload.cost !== '' ? Math.max(0, Number(payload.cost)) : ing.restock_cost;

  const time = nowTime();
  const nowIso = new Date().toISOString();

  db.run('BEGIN TRANSACTION');
  try {
    db.run('UPDATE ingredients SET stock = stock + ? WHERE id = ?', [qty, ingId]);
    db.run(
      'INSERT INTO stock_logs (time_label, created_at, type, ref, detail) VALUES (?, ?, ?, ?, ?)',
      [time, nowIso, 'in', 'RESTOK', `${ing.name} +${qty}${ing.unit}`]
    );
    if (cost > 0) {
      db.run(
        'INSERT INTO finance_ledger (time_label, created_at, type, category, description, amount) VALUES (?, ?, ?, ?, ?, ?)',
        [time, nowIso, 'out', 'Restok Bahan', `Beli ${ing.name} (+${qty} ${ing.unit})`, cost]
      );
    }
    db.run('COMMIT');
    persist();
    return { ok: true, ing, qty, cost, state: getAllState() };
  } catch (err) {
    db.run('ROLLBACK');
    return { ok: false, error: err.message };
  }
}

function sanitizeRecipe(rawRecipe, isDrink) {
  const clean = {};
  if (rawRecipe && typeof rawRecipe === 'object') {
    Object.entries(rawRecipe).forEach(([ingId, amt]) => {
      const n = Number(amt);
      if (ingId && Number.isFinite(n) && n > 0) {
        clean[ingId] = n;
      }
    });
  }
  if (Object.keys(clean).length > 0) return clean;
  return isDrink ? { ing_beans: 18, ing_milk: 150 } : { ing_croissant: 1 };
}

function addIngredient({ name, unit, stock, minStock, restockQty, restockCost }) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return { ok: false, error: 'Nama bahan tidak boleh kosong.' };
  const cleanUnit = ['gram', 'ml', 'pcs'].includes(unit) ? unit : 'gram';
  const initStock = Math.max(0, Number(stock) || 0);
  const maxStock = Math.max(initStock, Number(minStock || 0) * 4, 100);
  const minVal = Math.max(0, Number(minStock) || 0);
  const rQty = Math.max(1, Number(restockQty) || 100);
  const rCost = Math.max(0, Number(restockCost) || 0);
  const id = 'ing_' + Date.now();
  db.run(
    'INSERT INTO ingredients (id, name, stock, max_stock, min_stock, unit, restock_qty, restock_cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, cleanName, initStock, maxStock, minVal, cleanUnit, rQty, rCost]
  );
  persist();
  return { ok: true, id, state: getAllState() };
}

function addProduct({ name, category, price, isDrink, imageData, recipe }) {
  if (imageData) {
    if (typeof imageData !== 'string' || !imageData.startsWith('data:image/')) {
      return { ok: false, error: 'Format gambar produk tidak valid.' };
    }
    if (imageData.length > MAX_IMAGE_BASE64_LEN) {
      return { ok: false, error: 'Ukuran foto produk melebihi batas maksimal 2 MB.' };
    }
  }
  const id = 'm_' + Date.now();
  const finalRecipe = sanitizeRecipe(recipe, isDrink);
  db.run(
    'INSERT INTO products (id, name, category, price, is_drink, image_data, recipe_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, name, category, Number(price), isDrink ? 1 : 0, imageData || '', JSON.stringify(finalRecipe)]
  );
  persist();
  return { ok: true, id, state: getAllState() };
}

function updateProduct({ id, name, category, price, isDrink, imageData, recipe }) {
  if (!id) return { ok: false, error: 'ID produk tidak valid.' };
  if (imageData) {
    if (typeof imageData !== 'string' || !imageData.startsWith('data:image/')) {
      return { ok: false, error: 'Format gambar produk tidak valid.' };
    }
    if (imageData.length > MAX_IMAGE_BASE64_LEN) {
      return { ok: false, error: 'Ukuran foto produk melebihi batas maksimal 2 MB.' };
    }
  }
  const finalRecipe = sanitizeRecipe(recipe, isDrink);
  db.run(
    'UPDATE products SET name = ?, category = ?, price = ?, is_drink = ?, image_data = ?, recipe_json = ? WHERE id = ?',
    [name, category, Number(price), isDrink ? 1 : 0, imageData || '', JSON.stringify(finalRecipe), id]
  );
  persist();
  return { ok: true, id, state: getAllState() };
}

function deleteProduct(id) {
  db.run('DELETE FROM products WHERE id = ?', [id]);
  persist();
  return { ok: true, state: getAllState() };
}

function saveSettings({ shopName, taxRate, autoSticker }) {
  db.run('BEGIN TRANSACTION');
  try {
    db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('shop_name', ?)", [shopName]);
    db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('tax_rate', ?)", [String(taxRate)]);
    db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('auto_sticker', ?)", [autoSticker ? '1' : '0']);
    db.run('COMMIT');
    persist();
    return { ok: true, state: getAllState() };
  } catch (err) {
    db.run('ROLLBACK');
    return { ok: false, error: err.message };
  }
}

function resetDemoDatabase() {
  db.run('BEGIN TRANSACTION');
  try {
    ['users', 'settings', 'ingredients', 'products', 'transactions', 'transaction_items', 'finance_ledger', 'stock_logs'].forEach((t) => {
      db.run(`DELETE FROM ${t}`);
    });
    db.run('COMMIT');
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
  seedIfEmpty();
  return { ok: true, state: getAllState() };
}

module.exports = {
  initDatabase,
  getAllState,
  loginUser,
  processOrder,
  markOrderDone,
  addExpense,
  restockIngredient,
  addIngredient,
  addProduct,
  updateProduct,
  deleteProduct,
  saveSettings,
  resetDemoDatabase
};
