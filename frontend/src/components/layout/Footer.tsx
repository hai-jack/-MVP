import React from "react";
import Link from "next/link";
import { PawPrint, Heart, Github } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <PawPrint size={20} className="text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                PawHome
              </span>
            </Link>
            <p className="text-muted text-sm max-w-md">
              PawHome 致力于连接待领养宠物与充满爱心的领养者，为每一个小生命找到温暖的家。
            </p>
            <div className="flex items-center gap-2 mt-4 text-sm text-muted">
              <span>用爱</span>
              <Heart size={14} className="text-red-500 fill-red-500" />
              <span>搭建</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">快速链接</h4>
            <ul className="space-y-2">
              {[
                { href: "/pets", label: "浏览宠物" },
                { href: "/pets?species=dog", label: "狗狗领养" },
                { href: "/pets?species=cat", label: "猫咪领养" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">支持</h4>
            <ul className="space-y-2">
              {[
                { href: "#", label: "关于我们" },
                { href: "#", label: "领养须知" },
                { href: "#", label: "联系我们" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted">
            © 2026 PawHome. All rights reserved.
          </p>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-foreground transition-colors"
          >
            <Github size={20} />
          </a>
        </div>
      </div>
    </footer>
  );
}
