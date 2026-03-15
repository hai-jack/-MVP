"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PawPrint, User, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { signIn, signUp } from "@/actions/auth";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const action = mode === "login" ? signIn : signUp;
      const result = await action(formData);
      if (result.error) {
        setError(result.error);
      } else {
        if (mode === "register") {
          // 注册成功后自动登录
          const loginResult = await signIn(formData);
          if (loginResult.error) {
            setError("注册成功，但自动登录失败，请手动登录");
            setMode("login");
            return;
          }
        }
        const params = new URLSearchParams(window.location.search);
        const redirect = params.get("redirect");
        router.push(redirect || "/");
        router.refresh();
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-slate-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-surface rounded-[24px] border border-border shadow-2xl shadow-primary/5 p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4">
              <PawPrint size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold">
              {mode === "login" ? "欢迎回来" : "创建账号"}
            </h1>
            <p className="text-muted mt-1">
              {mode === "login" ? "登录你的 PawHome 账号" : "加入 PawHome 大家庭"}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex p-1.5 bg-surface-hover rounded-2xl mb-8">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => { setMode(tab); setError(null); }}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  mode === tab
                    ? "bg-surface shadow-sm text-primary"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {tab === "login" ? "账号登录" : "加入我们"}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm justify-center flex items-center gap-2">
              <User size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full name (register only) */}
            {mode === "register" && (
              <div>
                <label className="block text-sm font-medium mb-1.5">昵称</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    name="full_name"
                    type="text"
                    placeholder="你希望别人怎么称呼你"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                  />
                </div>
              </div>
            )}

            {/* Username */}
            <div>
              <label className="block text-sm font-medium mb-1.5">用户名</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  name="username"
                  type="text"
                  required
                  placeholder="请输入用户名"
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-1.5">密码</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder={mode === "register" ? "至少6个字符" : "请输入密码"}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98]"
            >
              {isPending ? (
                <Loader2 size={18} className="animate-spin" />
              ) : null}
              {mode === "login" ? "登录" : "注册"}
            </button>
          </form>

          <p className="text-xs text-muted text-center mt-6">
            {mode === "login"
              ? "还没有账号？点击上方「注册」按钮"
              : "已有账号？点击上方「登录」按钮"}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
