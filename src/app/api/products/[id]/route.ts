import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// 更新商品
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, categoryId, unit, spec, minStock } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "商品名称不能为空" }, { status: 400 });
    }

    const result = await db
      .update(schema.products)
      .set({
        name: name.trim(),
        categoryId: categoryId || null,
        unit: unit || "个",
        spec: spec || null,
        minStock: minStock || 0,
      })
      .where(eq(schema.products.id, Number(id)))
      .returning()
      .get();

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "更新商品失败" }, { status: 500 });
  }
}

// 删除商品
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = Number(id);

    // 检查是否有关联的入库/出库记录
    const stockInRecords = await db
      .select()
      .from(schema.stockIn)
      .where(eq(schema.stockIn.productId, productId))
      .all();
    const stockOutRecords = await db
      .select()
      .from(schema.stockOut)
      .where(eq(schema.stockOut.productId, productId))
      .all();

    if (stockInRecords.length > 0 || stockOutRecords.length > 0) {
      return NextResponse.json(
        { error: "该商品存在入库/出库记录，无法删除" },
        { status: 400 }
      );
    }

    await db.delete(schema.products)
      .where(eq(schema.products.id, productId))
      .run();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "删除商品失败" }, { status: 500 });
  }
}
