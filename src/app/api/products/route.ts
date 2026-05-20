import { db, schema } from "@/db";
import { eq, like, and } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// 获取商品列表（支持搜索和分类筛选）
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const categoryId = searchParams.get("categoryId");

    const conditions = [];
    if (search) {
      conditions.push(like(schema.products.name, `%${search}%`));
    }
    if (categoryId) {
      conditions.push(eq(schema.products.categoryId, Number(categoryId)));
    }

    let query = db
      .select({
        id: schema.products.id,
        name: schema.products.name,
        categoryId: schema.products.categoryId,
        categoryName: schema.categories.name,
        unit: schema.products.unit,
        spec: schema.products.spec,
        minStock: schema.products.minStock,
        currentStock: schema.products.currentStock,
        createdAt: schema.products.createdAt,
      })
      .from(schema.products)
      .leftJoin(
        schema.categories,
        eq(schema.products.categoryId, schema.categories.id)
      );

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }

    const list = await query.all();
    return NextResponse.json(list);
  } catch (error) {
    return NextResponse.json({ error: "获取商品失败" }, { status: 500 });
  }
}

// 新增商品
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, categoryId, unit, spec, minStock } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "商品名称不能为空" }, { status: 400 });
    }

    const result = await db
      .insert(schema.products)
      .values({
        name: name.trim(),
        categoryId: categoryId || null,
        unit: unit || "个",
        spec: spec || null,
        minStock: minStock || 0,
      })
      .returning()
      .get();

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "创建商品失败" }, { status: 500 });
  }
}
