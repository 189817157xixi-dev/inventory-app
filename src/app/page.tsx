"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DashboardData {
  stats: {
    productCount: number;
    todayIn: number;
    todayInCount: number;
    todayOut: number;
    todayOutCount: number;
    warningCount: number;
  };
  warnings: Array<{
    id: number;
    name: string;
    unit: string;
    currentStock: number;
    minStock: number;
    categoryName: string | null;
  }>;
  recentActivities: Array<{
    id: number;
    type: string;
    productName: string | null;
    quantity: number;
    unit: string | null;
    date: string;
    createdAt: string;
  }>;
}

export default function HomePage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">加载中...</p>
      </div>
    );
  }

  const statCards = [
    {
      title: "商品总数",
      value: data.stats.productCount,
      suffix: "种",
      icon: "📦",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "今日入库",
      value: data.stats.todayIn,
      suffix: `件（${data.stats.todayInCount}单）`,
      icon: "📥",
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "今日出库",
      value: data.stats.todayOut,
      suffix: `件（${data.stats.todayOutCount}单）`,
      icon: "📤",
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "库存预警",
      value: data.stats.warningCount,
      suffix: "项",
      icon: "⚠️",
      color: data.stats.warningCount > 0 ? "text-red-600" : "text-gray-600",
      bg: data.stats.warningCount > 0 ? "bg-red-50" : "bg-gray-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">首页概览</h1>
        <p className="text-gray-500 mt-1">家庭生活用品进销存一目了然</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card key={card.title} className={card.bg}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className={`text-2xl font-bold mt-1 ${card.color}`}>
                    {card.value}
                    <span className="text-sm font-normal text-gray-500 ml-1">
                      {card.suffix}
                    </span>
                  </p>
                </div>
                <span className="text-3xl">{card.icon}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 库存预警 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <span>⚠️</span> 库存不足预警
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.warnings.length > 0 ? (
              <div className="space-y-3">
                {data.warnings.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100"
                  >
                    <div>
                      <p className="font-medium text-gray-800">{item.name}</p>
                      {item.categoryName && (
                        <Badge variant="secondary" className="mt-1 text-xs">
                          {item.categoryName}
                        </Badge>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-red-600 font-bold">
                        {item.currentStock} {item.unit}
                      </p>
                      <p className="text-xs text-gray-500">
                        预警值：{item.minStock} {item.unit}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-400 py-6">
                所有商品库存充足
              </p>
            )}
          </CardContent>
        </Card>

        {/* 最近操作 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <span>🕐</span> 最近操作
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentActivities.length > 0 ? (
              <div className="space-y-3">
                {data.recentActivities.map((item, idx) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded"
                  >
                    <span
                      className={`text-lg ${
                        item.type === "in" ? "text-green-500" : "text-orange-500"
                      }`}
                    >
                      {item.type === "in" ? "📥" : "📤"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {item.productName}
                      </p>
                      <p className="text-xs text-gray-500">{item.date}</p>
                    </div>
                    <Badge
                      variant={item.type === "in" ? "default" : "secondary"}
                    >
                      {item.type === "in" ? "+" : "-"}
                      {item.quantity} {item.unit}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-400 py-6">暂无操作记录</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
