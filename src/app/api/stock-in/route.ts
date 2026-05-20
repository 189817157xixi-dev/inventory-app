import { db, schema } from "@/db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// 获取入库记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const conditions = [];
    if (startDate) {
      conditions.push(gte(schema.stockIn.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(schema.stockIn.date, endDate));
    }

    let query = db
      .select({
        id: schema.stockIn.id,
        productId: schema.stockIn.productId,
        productName: schema.products.name,
        productUnit: schema.products.unit,
        quantity: schema.stockIn.quantity,
        price: schema.stockIn.price,
        supplier: schema.stockIn.supplier,
        date: schema.stockIn.date,
        note: schema.stockIn.note,
        createdAt: schema.stockIn.createdAt,
      })
      .from(schema.stockIn)
      .leftJoin(
        schema.products,
        eq(schema.stockIn.productId, schema.products.id)
      )
      .orderBy(desc(schema.stockIn.date));

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }

    const list = await query.all();
    return NextResponse.json(list);
  } catch (error) {
    return NextResponse.json({ error: "获取入库记录失败" }, { status: 500 });
  }
}

// 新增入库记录
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, quantity, price, supplier, date, note } = body;

    if (!productId || !quantity || quantity <= 0) {
      return NextResponse.json(
        { error: "请选择商品并输入有效数量" },
        { status: 400 }
      );
    }

    if (!date) {
      return NextResponse.json(
        { error: "请选择入库日期" },
        { status: 400 }
      );
    }

    // 创建入库记录
    const result = await db
      .insert(schema.stockIn)
      .values({
        productId,
        quantity,
        price: price || null,
        supplier: supplier || null,
        date,
        note: note || null,
      })
      .returning()
      .get();

    // 更新商品库存
    await db.update(schema.products)
      .set({
        currentStock: sql`${schema.products.currentStock} + ${quantity}`,
      })
      .where(eq(schema.products.id, productId))
      .run();

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "入库操作失败" }, { status: 500 });
  }
}
