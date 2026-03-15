"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, PawPrint, Menu, X, User, LayoutDashboard, FileText, Bell, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/types/database";
import Button from "@/components/ui/Button";

export default function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authUser, setAuthUser] = useState<boolean>(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        setAuthUser(true);
        const { data } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .single();
        if (data) setUser(data as UserProfile);
      }
    };
    getUser();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAuthUser(false);
    window.location.href = "/";
  };

  const navLinks = [
    { href: "/", label: "首页" },
    { href: "/pets", label: "浏览宠物" },
  ];

  const userMenuItems = [
    { href: "/profile", label: "个人中心", icon: User },
    { href: "/applications", label: "我的申请", icon: FileText },
    { href: "/favorites", label: "我的收藏", icon: Heart },
    ...(user?.role === "publisher" || user?.role === "admin"
      ? [{ href: "/dashboard", label: "管理面板", icon: LayoutDashboard }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <PawPrint size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              PawHome
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-all duration-200 
                  ${pathname === link.href
                    ? "text-primary border-b-2 border-primary pb-0.5"
                    : "text-muted hover:text-primary"
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {/* Right Actions (Desktop Only) */}
          <div className="hidden md:flex items-center gap-4">
            {authUser ? (
              <div className="relative">
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                    {user?.avatar_url ? (
                      <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      (user?.full_name?.[0] || "U").toUpperCase()
                    )}
                  </div>
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 bg-surface rounded-xl border border-border shadow-xl py-2 overflow-hidden"
                    >
                      <div className="px-4 py-2 border-b border-border">
                        <p className="text-sm font-semibold truncate">{user?.full_name || "用户"}</p>
                        <p className="text-xs text-muted capitalize">{user?.role || "user"}</p>
                      </div>
                      {userMenuItems.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-surface-hover transition-colors"
                        >
                          <item.icon size={16} className="text-muted" />
                          {item.label}
                        </Link>
                      ))}
                      <div className="border-t border-border mt-1 pt-1">
                        <button
                          onClick={handleSignOut}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors cursor-pointer"
                        >
                          <LogOut size={16} />
                          退出登录
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/login">
                <Button size="sm" variant="primary">
                  登录
                </Button>
              </Link>
            )}

          </div>
        </div>
      </div>
    </header>
  );
}
