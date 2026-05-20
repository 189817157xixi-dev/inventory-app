import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// 商品分类表
export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

// 商品表
export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  unit: text("unit").notNull().default("个"), // 计量单位：个、瓶、包、箱等
  spec: text("spec"), // 规格
  minStock: integer("min_stock").notNull().default(0), // 最低库存预警值
  currentStock: integer("current_stock").notNull().default(0), // 当前库存
  image: text("image"), // 图片URL
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

// 入库记录表
export const stockIn = sqliteTable("stock_in", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: real("price"), // 采购单价
  supplier: text("supplier"), // 供应商/购买渠道
  date: text("date").notNull(), // 入库日期
  note: text("note"), // 备注
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

// 出库记录表
export const stockOut = sqliteTable("stock_out", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull(),
  purpose: text("purpose"), // 用途：自用、赠送、过期丢弃等
  date: text("date").notNull(), // 出库日期
  note: text("note"), // 备注
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});
