import { db, schema } from "@/db";
import { eq, lte, desc, sql, count } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // 获取所有商品及库存信息
    const inventory = await db
      .select({
        id: schema.products.id,
        name: schema.products.name,
        categoryId: schema.products.categoryId,
        categoryName: schema.categories.name,
        unit: schema.products.unit,
        spec: schema.products.spec,
        currentStock: schema.products.currentStock,
        minStock: schema.products.minStock,
      })
      .from(schema.products)
      .leftJoin(
        schema.categories,
        eq(schema.products.categoryId, schema.categories.id)
      )
      .all();

    // 库存不足预警
    const warnings = inventory.filter(
      (item) => item.minStock > 0 && item.currentStock <= item.minStock
    );

    // 今日统计
    const today = new Date().toISOString().split("T")[0];

    const todayStockIn = await db
      .select({
        total: sql<number>`COALESCE(SUM(${schema.stockIn.quantity}), 0)`,
        count: count(),
      })
      .from(schema.stockIn)
      .where(eq(schema.stockIn.date, today))
      .get();

    const todayStockOut = await db
      .select({
        total: sql<number>`COALESCE(SUM(${schema.stockOut.quantity}), 0)`,
        count: count(),
      })
      .from(schema.stockOut)
      .where(eq(schema.stockOut.date, today))
      .get();

    // 商品总数
    const productCount = await db
      .select({ count: count() })
      .from(schema.products)
      .get();

    // 最近操作（最新10条入库+出库记录）
    const recentStockIn = await db
      .select({
        id: schema.stockIn.id,
        type: sql<string>`'in'`,
        productName: schema.products.name,
        quantity: schema.stockIn.quantity,
        unit: schema.products.unit,
        date: schema.stockIn.date,
        createdAt: schema.stockIn.createdAt,
      })
      .from(schema.stockIn)
      .leftJoin(schema.products, eq(schema.stockIn.productId, schema.products.id))
      .orderBy(desc(schema.stockIn.createdAt))
      .limit(5)
      .all();

    const recentStockOut = await db
      .select({
        id: schema.stockOut.id,
        type: sql<string>`'out'`,
        productName: schema.products.name,
        quantity: schema.stockOut.quantity,
        unit: schema.products.unit,
        date: schema.stockOut.date,
        createdAt: schema.stockOut.createdAt,
      })
      .from(schema.stockOut)
      .leftJoin(schema.products, eq(schema.stockOut.productId, schema.products.id))
      .orderBy(desc(schema.stockOut.createdAt))
      .limit(5)
      .all();

    const recentActivities = [...recentStockIn, ...recentStockOut]
      .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
      .slice(0, 10);

    return NextResponse.json({
      inventory,
      warnings,
      stats: {
        productCount: productCount?.count || 0,
        todayIn: todayStockIn?.total || 0,
        todayInCount: todayStockIn?.count || 0,
        todayOut: todayStockOut?.total || 0,
        todayOutCount: todayStockOut?.count || 0,
        warningCount: warnings.length,
      },
      recentActivities,
    });
  } catch (error) {
    return NextResponse.json({ error: "获取统计数据失败" }, { status: 500 });
  }
}
