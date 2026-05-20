"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Badge } from "@/components/ui/badge";

interface Category {
  id: number;
  name: string;
  description: string | null;
}

interface Product {
  id: number;
  name: string;
  categoryId: number | null;
  categoryName: string | null;
  unit: string;
  spec: string | null;
  minStock: number;
  currentStock: number;
  createdAt: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<{ id: number; name: string } | null>(null);
  const [editCategoryName, setEditCategoryName] = useState("");

  // 表单状态
  const [form, setForm] = useState({
    name: "",
    categoryId: "",
    unit: "个",
    spec: "",
    minStock: 0,
  });

  const fetchProducts = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterCategory) params.set("categoryId", filterCategory);
    const res = await fetch(`/api/products?${params}`);
    const data = await res.json();
    setProducts(data);
  }, [search, filterCategory]);

  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data);
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts]);

  const handleSubmit = async () => {
    const url = editingProduct
      ? `/api/products/${editingProduct.id}`
      : "/api/products";
    const method = editingProduct ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
      }),
    });

    if (res.ok) {
      setDialogOpen(false);
      resetForm();
      fetchProducts();
    } else {
      const data = await res.json();
      alert(data.error || "操作失败");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定要删除这个商品吗？")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchProducts();
    } else {
      const data = await res.json();
      alert(data.error || "删除失败");
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      categoryId: product.categoryId?.toString() || "",
      unit: product.unit,
      spec: product.spec || "",
      minStock: product.minStock,
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setForm({ name: "", categoryId: "", unit: "个", spec: "", minStock: 0 });
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName.trim() }),
    });
    if (res.ok) {
      setNewCategoryName("");
      setCategoryDialogOpen(false);
      fetchCategories();
    }
  };

  const handleEditCategory = async () => {
    if (!editingCategory || !editCategoryName.trim()) return;
    const res = await fetch(`/api/categories/${editingCategory.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editCategoryName.trim() }),
    });
    if (res.ok) {
      setEditingCategory(null);
      setEditCategoryName("");
      fetchCategories();
      fetchProducts();
    } else {
      const data = await res.json();
      alert(data.error || "编辑失败");
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm("确定要删除这个分类吗？")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchCategories();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">商品管理</h1>
        <div className="flex gap-2">
          <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
            <DialogTrigger render={<Button variant="outline" />}>
              管理分类
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>管理商品分类</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="输入分类名称"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
                  />
                  <Button onClick={handleAddCategory}>添加</Button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded"
                    >
                      {editingCategory?.id === cat.id ? (
                        <div className="flex gap-2 flex-1 mr-2">
                          <Input
                            value={editCategoryName}
                            onChange={(e) => setEditCategoryName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleEditCategory()}
                            className="h-8"
                            autoFocus
                          />
                          <Button size="sm" onClick={handleEditCategory}>
                            保存
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingCategory(null);
                              setEditCategoryName("");
                            }}
                          >
                            取消
                          </Button>
                        </div>
                      ) : (
                        <>
                          <span>{cat.name}</span>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingCategory({ id: cat.id, name: cat.name });
                                setEditCategoryName(cat.name);
                              }}
                            >
                              编辑
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:text-red-700"
                              onClick={() => handleDeleteCategory(cat.id)}
                            >
                              删除
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                  {categories.length === 0 && (
                    <p className="text-center text-gray-400 py-4">暂无分类</p>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}
          >
            <DialogTrigger render={<Button />}>
              + 新增商品
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingProduct ? "编辑商品" : "新增商品"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>商品名称 *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="如：洗衣液、纸巾"
                  />
                </div>
                <div>
                  <Label>分类</Label>
                  <Select
                    value={form.categoryId || undefined}
                    onValueChange={(val: string | null) =>
                      setForm({ ...form, categoryId: val ?? "" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择分类" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>计量单位</Label>
                    <Input
                      value={form.unit}
                      onChange={(e) =>
                        setForm({ ...form, unit: e.target.value })
                      }
                      placeholder="个、瓶、包"
                    />
                  </div>
                  <div>
                    <Label>规格</Label>
                    <Input
                      value={form.spec}
                      onChange={(e) =>
                        setForm({ ...form, spec: e.target.value })
                      }
                      placeholder="500ml、100抽"
                    />
                  </div>
                </div>
                <div>
                  <Label>最低库存预警</Label>
                  <Input
                    type="number"
                    value={form.minStock}
                    onChange={(e) =>
                      setForm({ ...form, minStock: Number(e.target.value) })
                    }
                    min={0}
                  />
                </div>
                <Button onClick={handleSubmit} className="w-full">
                  {editingProduct ? "保存修改" : "确认添加"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="flex gap-4 flex-wrap">
        <Input
          placeholder="搜索商品名称..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select
          value={filterCategory}
          onValueChange={(val: string | null) => setFilterCategory(val === "all" ? "" : (val ?? ""))}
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
      </div>

      {/* 商品列表 */}
      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>商品名称</TableHead>
              <TableHead>分类</TableHead>
              <TableHead>规格</TableHead>
              <TableHead>单位</TableHead>
              <TableHead className="text-center">当前库存</TableHead>
              <TableHead className="text-center">预警值</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell>
                  {product.categoryName ? (
                    <Badge variant="secondary">{product.categoryName}</Badge>
                  ) : (
                    <span className="text-gray-400">未分类</span>
                  )}
                </TableCell>
                <TableCell>{product.spec || "-"}</TableCell>
                <TableCell>{product.unit}</TableCell>
                <TableCell className="text-center">
                  <span
                    className={
                      product.currentStock <= product.minStock && product.minStock > 0
                        ? "text-red-500 font-bold"
                        : ""
                    }
                  >
                    {product.currentStock}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  {product.minStock}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(product)}
                  >
                    编辑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500"
                    onClick={() => handleDelete(product.id)}
                  >
                    删除
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {products.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-8 text-gray-400"
                >
                  暂无商品，点击"+ 新增商品"开始添加
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
