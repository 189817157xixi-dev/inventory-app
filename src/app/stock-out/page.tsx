"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Product {
  id: number;
  name: string;
  unit: string;
  currentStock: number;
}

interface StockOutRecord {
  id: number;
  productId: number;
  productName: string | null;
  productUnit: string | null;
  quantity: number;
  purpose: string | null;
  date: string;
  note: string | null;
  createdAt: string;
}

const purposeOptions = ["自用", "赠送", "过期丢弃", "损耗", "其他"];

export default function StockOutPage() {
  const [records, setRecords] = useState<StockOutRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [form, setForm] = useState({
    productId: "",
    quantity: 1,
    purpose: "",
    date: new Date().toISOString().split("T")[0],
    note: "",
  });

  const fetchRecords = useCallback(async () => {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    const res = await fetch(`/api/stock-out?${params}`);
    const data = await res.json();
    setRecords(data);
  }, [startDate, endDate]);

  const fetchProducts = async () => {
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    fetchRecords();
    fetchProducts();
  }, [fetchRecords]);

  const selectedProduct = products.find(
    (p) => p.id === Number(form.productId)
  );

  const handleSubmit = async () => {
    const res = await fetch("/api/stock-out", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        productId: Number(form.productId),
        quantity: Number(form.quantity),
      }),
    });

    if (res.ok) {
      setDialogOpen(false);
      setForm({
        productId: "",
        quantity: 1,
        purpose: "",
        date: new Date().toISOString().split("T")[0],
        note: "",
      });
      fetchRecords();
      fetchProducts();
    } else {
      const data = await res.json();
      alert(data.error || "出库失败");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">出库管理</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button />}>
            + 新增出库
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>新增出库</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>选择商品 *</Label>
                <Select
                  value={form.productId || undefined}
                  onValueChange={(val: string | null) =>
                    setForm({ ...form, productId: val ?? "" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择商品" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id.toString()}>
                        {p.name}（库存：{p.currentStock} {p.unit}）
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedProduct && (
                  <p className="text-xs text-gray-500 mt-1">
                    当前库存：{selectedProduct.currentStock}{" "}
                    {selectedProduct.unit}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>数量 *</Label>
                  <Input
                    type="number"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: Number(e.target.value) })
                    }
                    min={1}
                    max={selectedProduct?.currentStock}
                  />
                </div>
                <div>
                  <Label>用途</Label>
                  <Select
                    value={form.purpose || undefined}
                    onValueChange={(val: string | null) =>
                      setForm({ ...form, purpose: val ?? "" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择用途" />
                    </SelectTrigger>
                    <SelectContent>
                      {purposeOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>出库日期 *</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm({ ...form, date: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>备注</Label>
                <Textarea
                  value={form.note}
                  onChange={(e) =>
                    setForm({ ...form, note: e.target.value })
                  }
                  placeholder="可选备注信息"
                  rows={2}
                />
              </div>
              <Button onClick={handleSubmit} className="w-full">
                确认出库
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* 日期筛选 */}
      <div className="flex gap-4 items-end flex-wrap">
        <div>
          <Label className="text-xs text-gray-500">开始日期</Label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-40"
          />
        </div>
        <div>
          <Label className="text-xs text-gray-500">结束日期</Label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-40"
          />
        </div>
        {(startDate || endDate) && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
          >
            清除筛选
          </Button>
        )}
      </div>

      {/* 出库记录列表 */}
      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>日期</TableHead>
              <TableHead>商品</TableHead>
              <TableHead className="text-center">数量</TableHead>
              <TableHead>用途</TableHead>
              <TableHead>备注</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.id}>
                <TableCell>{record.date}</TableCell>
                <TableCell className="font-medium">
                  {record.productName}
                </TableCell>
                <TableCell className="text-center">
                  {record.quantity} {record.productUnit}
                </TableCell>
                <TableCell>{record.purpose || "-"}</TableCell>
                <TableCell className="text-gray-500">
                  {record.note || "-"}
                </TableCell>
              </TableRow>
            ))}
            {records.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-8 text-gray-400"
                >
                  暂无出库记录
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
