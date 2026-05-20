"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface InventoryItem {
  id: number;
  name: string;
  categoryId: number | null;
  categoryName: string | null;
  unit: string;
  spec: string | null;
  currentStock: number;
  minStock: number;
}

interface Category {
  id: number;
  name: string;
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((data) => setInventory(data.inventory || []));
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories);
  }, []);

  const filtered = inventory.filter((item) => {
    if (search && !item.name.includes(search)) return false;
    if (filterCategory && item.categoryId !== Number(filterCategory))
      return false;
    if (filterStatus === "warning" && !(item.minStock > 0 && item.currentStock <= item.minStock))
      return false;
    if (filterStatus === "normal" && item.minStock > 0 && item.currentStock <= item.minStock)
      return false;
    return true;
  });

  const totalItems = filtered.reduce((sum, item) => sum + item.currentStock, 0);
  const warningItems = filtered.filter(
    (item) => item.minStock > 0 && item.currentStock <= item.minStock
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">库存统计</h1>
        <p className="text-gray-500 mt-1">
          共 {filtered.length} 种商品，总库存 {totalItems} 件
          {warningItems > 0 && (
            <span className="text-red-500 ml-2">
              （{warningItems} 项库存不足）
            </span>
          )}
        </p>
      </div>

      {/* 筛选 */}
      <div className="flex gap-4 flex-wrap">
        <Input
          placeholder="搜索商品名称..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select
          value={filterCategory || undefined}
          onValueChange={(val: string | null) =>
            setFilterCategory(val === "all" ? "" : (val ?? ""))
          }
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="全部分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部分类</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id.toString()}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filterStatus || undefined}
          onValueChange={(val: string | null) =>
            setFilterStatus(val === "all" ? "" : (val ?? ""))
          }
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="全部状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            <SelectItem value="warning">库存不足</SelectItem>
            <SelectItem value="normal">库存正常</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 库存列表 */}
      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>商品名称</TableHead>
              <TableHead>分类</TableHead>
              <TableHead>规格</TableHead>
              <TableHead className="text-center">当前库存</TableHead>
              <TableHead className="text-center">预警值</TableHead>
              <TableHead className="text-center">状态</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((item) => {
              const isWarning =
                item.minStock > 0 && item.currentStock <= item.minStock;
              return (
                <TableRow
                  key={item.id}
                  className={isWarning ? "bg-red-50" : ""}
                >
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>
                    {item.categoryName ? (
                      <Badge variant="secondary">{item.categoryName}</Badge>
                    ) : (
                      <span className="text-gray-400">未分类</span>
                    )}
                  </TableCell>
                  <TableCell>{item.spec || "-"}</TableCell>
                  <TableCell className="text-center">
                    <span
                      className={`font-bold ${
                        isWarning ? "text-red-600" : "text-gray-800"
                      }`}
                    >
                      {item.currentStock}
                    </span>{" "}
                    <span className="text-gray-500 text-sm">{item.unit}</span>
                  </TableCell>
                  <TableCell className="text-center text-gray-500">
                    {item.minStock > 0
                      ? `${item.minStock} ${item.unit}`
                      : "-"}
                  </TableCell>
                  <TableCell className="text-center">
                    {isWarning ? (
                      <Badge variant="destructive">库存不足</Badge>
                    ) : (
                      <Badge variant="secondary">正常</Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-gray-400"
                >
                  暂无库存数据
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
