"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PawPrint, FileText, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function BottomNav() {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };
    checkAuth();
  }, []);

  const navItems = [
    { href: "/", label: "首页", icon: Home },
    { href: "/pets", label: "浏览宠物", icon: PawPrint },
    { href: "/applications", label: "申请", icon: FileText, auth: true },
    { href: "/profile", label: "我的", icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 z-50 w-full bg-surface border-t border-border pb-safe">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          // 对需要登录但未登录的入口，统一跳转向登录页（或 profile，由中间件接管也可）
          const finalHref = (item.auth && !isAuthenticated) ? "/login" : item.href;
          const isActive = pathname === item.href || (pathname === "/login" && item.href === "/profile");

          return (
            <Link
              key={item.href}
              href={finalHref}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive ? "text-primary" : "text-muted hover:text-foreground"
              }`}
            >
              <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
