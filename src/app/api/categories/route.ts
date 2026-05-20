import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// 获取所有分类
export async function GET() {
  try {
    const list = await db.select().from(schema.categories).all();
    return NextResponse.json(list);
  } catch (error) {
    return NextResponse.json({ error: "获取分类失败" }, { status: 500 });
  }
}

// 新增分类
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
    }

    const result = await db
      .insert(schema.categories)
      .values({ name: name.trim(), description })
      .returning()
      .get();

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "创建分类失败" }, { status: 500 });
  }
}
