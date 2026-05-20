import { db, schema } from "@/db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// 获取出库记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const conditions = [];
    if (startDate) {
      conditions.push(gte(schema.stockOut.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(schema.stockOut.date, endDate));
    }

    let query = db
      .select({
        id: schema.stockOut.id,
        productId: schema.stockOut.productId,
        productName: schema.products.name,
        productUnit: schema.products.unit,
        quantity: schema.stockOut.quantity,
        purpose: schema.stockOut.purpose,
        date: schema.stockOut.date,
        note: schema.stockOut.note,
        createdAt: schema.stockOut.createdAt,
      })
      .from(schema.stockOut)
      .leftJoin(
        schema.products,
        eq(schema.stockOut.productId, schema.products.id)
      )
      .orderBy(desc(schema.stockOut.date));

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }

    const list = await query.all();
    return NextResponse.json(list);
  } catch (error) {
    return NextResponse.json({ error: "获取出库记录失败" }, { status: 500 });
  }
}

// 新增出库记录
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, quantity, purpose, date, note } = body;

    if (!productId || !quantity || quantity <= 0) {
      return NextResponse.json(
        { error: "请选择商品并输入有效数量" },
        { status: 400 }
      );
    }

    if (!date) {
      return NextResponse.json(
        { error: "请选择出库日期" },
        { status: 400 }
      );
    }

    // 检查库存是否充足
    const product = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, productId))
      .get();

    if (!product) {
      return NextResponse.json({ error: "商品不存在" }, { status: 404 });
    }

    if (product.currentStock < quantity) {
      return NextResponse.json(
        {
          error: `库存不足！当前库存：${product.currentStock} ${product.unit}，出库数量：${quantity} ${product.unit}`,
        },
        { status: 400 }
      );
    }

    // 创建出库记录
    const result = await db
      .insert(schema.stockOut)
      .values({
        productId,
        quantity,
        purpose: purpose || null,
        date,
        note: note || null,
      })
      .returning()
      .get();

    // 更新商品库存
    await db.update(schema.products)
      .set({
        currentStock: sql`${schema.products.currentStock} - ${quantity}`,
      })
      .where(eq(schema.products.id, productId))
      .run();

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "出库操作失败" }, { status: 500 });
  }
}
