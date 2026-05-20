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
}

interface StockInRecord {
  id: number;
  productId: number;
  productName: string | null;
  productUnit: string | null;
  quantity: number;
  price: number | null;
  supplier: string | null;
  date: string;
  note: string | null;
  createdAt: string;
}

export default function StockInPage() {
  const [records, setRecords] = useState<StockInRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [form, setForm] = useState({
    productId: "",
    quantity: 1,
    price: "",
    supplier: "",
    date: new Date().toISOString().split("T")[0],
    note: "",
  });

  const fetchRecords = useCallback(async () => {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    const res = await fetch(`/api/stock-in?${params}`);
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

  const handleSubmit = async () => {
    const res = await fetch("/api/stock-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        productId: Number(form.productId),
        quantity: Number(form.quantity),
        price: form.price ? Number(form.price) : null,
      }),
    });

    if (res.ok) {
      setDialogOpen(false);
      setForm({
        productId: "",
        quantity: 1,
        price: "",
        supplier: "",
        date: new Date().toISOString().split("T")[0],
        note: "",
      });
      fetchRecords();
    } else {
      const data = await res.json();
      alert(data.error || "入库失败");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">入库管理</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button />}>
            + 新增入库
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>新增入库</DialogTitle>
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
                        {p.name}（{p.unit}）
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  />
                </div>
                <div>
                  <Label>单价（元）</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="可选"
                  />
                </div>
              </div>
              <div>
                <Label>供应商/购买渠道</Label>
                <Input
                  value={form.supplier}
                  onChange={(e) =>
                    setForm({ ...form, supplier: e.target.value })
                  }
                  placeholder="如：京东、超市"
                />
              </div>
              <div>
                <Label>入库日期 *</Label>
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
                确认入库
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

      {/* 入库记录列表 */}
      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>日期</TableHead>
              <TableHead>商品</TableHead>
              <TableHead className="text-center">数量</TableHead>
              <TableHead className="text-center">单价</TableHead>
              <TableHead>供应商</TableHead>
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
                <TableCell className="text-center">
                  {record.price ? `¥${record.price.toFixed(2)}` : "-"}
                </TableCell>
                <TableCell>{record.supplier || "-"}</TableCell>
                <TableCell className="text-gray-500">
                  {record.note || "-"}
                </TableCell>
              </TableRow>
            ))}
            {records.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-gray-400"
                >
                  暂无入库记录
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
