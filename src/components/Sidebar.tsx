"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: "/", label: "首页", icon: "📊" },
  { href: "/products", label: "商品管理", icon: "📦" },
  { href: "/stock-in", label: "入库管理", icon: "📥" },
  { href: "/stock-out", label: "出库管理", icon: "📤" },
  { href: "/inventory", label: "库存统计", icon: "📋" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* 移动端顶部导航栏 */}
      <div className="md:hidden flex items-center justify-between bg-white border-b px-4 py-3">
        <h1 className="text-lg font-bold text-gray-800">家庭进销存</h1>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {collapsed ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* 移动端展开菜单 */}
      {collapsed && (
        <div className="md:hidden bg-white border-b shadow-lg">
          <nav className="flex flex-col p-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setCollapsed(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* 桌面端侧边栏 */}
      <aside className="hidden md:flex flex-col w-60 bg-white border-r min-h-screen">
        <div className="flex items-center gap-2 px-6 py-5 border-b">
          <span className="text-2xl">🏠</span>
          <h1 className="text-lg font-bold text-gray-800">家庭进销存</h1>
        </div>
        <nav className="flex-1 flex flex-col gap-1 p-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t text-xs text-gray-400 text-center">
          家庭生活用品管理 v1.0
        </div>
      </aside>
    </>
  );
}
