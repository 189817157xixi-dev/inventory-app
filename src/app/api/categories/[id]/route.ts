import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// 编辑分类
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
    }

    const result = await db
      .update(schema.categories)
      .set({ name: name.trim(), description: description ?? null })
      .where(eq(schema.categories.id, Number(id)))
      .returning()
      .get();

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "编辑分类失败" }, { status: 500 });
  }
}

// 删除分类
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.delete(schema.categories)
      .where(eq(schema.categories.id, Number(id)))
      .run();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "删除分类失败" }, { status: 500 });
  }
}
