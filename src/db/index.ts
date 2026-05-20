import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// 判断是否使用 Turso 云数据库（线上环境）
const isCloud = !!process.env.TURSO_DATABASE_URL;

let client: ReturnType<typeof createClient>;

if (isCloud) {
  // --- 线上环境：连接 Turso 云数据库 ---
  client = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
} else {
  // --- 本地开发：使用本地 SQLite 文件 ---
  const fs = await import("fs");
  const path = await import("path");
  const DB_PATH = path.join(process.cwd(), "data", "inventory.db");
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  client = createClient({
    url: `file:${DB_PATH}`,
  });
}

// 自动建表
await client.executeMultiple(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    unit TEXT NOT NULL DEFAULT '个',
    spec TEXT,
    min_stock INTEGER NOT NULL DEFAULT 0,
    current_stock INTEGER NOT NULL DEFAULT 0,
    image TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS stock_in (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL,
    price REAL,
    supplier TEXT,
    date TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS stock_out (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL,
    purpose TEXT,
    date TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// 预置常用家庭用品分类（仅在首次运行时插入）
const existingCategories = await client.execute(
  "SELECT COUNT(*) as count FROM categories"
);
const count = Number(existingCategories.rows[0]?.count ?? 0);

if (count === 0) {
  const defaultCategories = [
    { name: "清洁用品", description: "洗衣液、洗洁精、消毒液、拖把等" },
    { name: "纸品", description: "纸巾、卫生纸、厨房用纸等" },
    { name: "个人护理", description: "洗发水、沐浴露、牙膏、牙刷等" },
    { name: "厨房用品", description: "保鲜膜、垃圾袋、洗碗布等" },
    { name: "食品调料", description: "油盐酱醋、调味料、干货等" },
    { name: "日常消耗", description: "电池、灯泡、垃圾袋等" },
    { name: "母婴用品", description: "奶粉、尿不湿、湿巾等" },
    { name: "其他", description: "其他家庭生活用品" },
  ];

  for (const cat of defaultCategories) {
    await client.execute({
      sql: "INSERT INTO categories (name, description) VALUES (?, ?)",
      args: [cat.name, cat.description],
    });
  }
}

export const db = drizzle(client, { schema });
export { schema };
