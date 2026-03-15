"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { User, Save, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import Input, { Textarea, Select } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { updateProfile } from "@/actions/auth";
import type { UserProfile } from "@/types/database";

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();
      setProfile(data as UserProfile);
      setLoading(false);
    };
    loadProfile();
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await updateProfile(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    });
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold">个人中心</h1>
          <p className="text-muted mt-1">管理你的个人信息和偏好设置</p>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              (profile.full_name?.[0] || "U").toUpperCase()
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold">{profile.full_name || "未设置姓名"}</h2>
            <p className="text-sm text-muted capitalize">{profile.role}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm">
              {error}
            </div>
          )}

          {saved && (
            <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl text-sm flex items-center gap-2">
              <CheckCircle size={16} />
              保存成功！
            </div>
          )}

          <Input
            name="full_name"
            label="姓名"
            defaultValue={profile.full_name || ""}
            placeholder="请输入姓名"
            icon={<User size={16} />}
          />

          <Input
            name="phone"
            label="手机号"
            defaultValue={profile.phone || ""}
            placeholder="请输入手机号"
          />

          <Select
            name="role"
            label="角色"
            defaultValue={profile.role}
            options={[
              { value: "user", label: "普通用户 — 浏览和申请领养" },
              { value: "publisher", label: "发布者 — 可以发布待领养宠物" },
            ]}
          />

          <Textarea
            name="bio"
            label="个人简介"
            defaultValue={profile.bio || ""}
            placeholder="介绍一下自己..."
          />

          <Button type="submit" loading={isPending} icon={<Save size={16} />}>
            保存修改
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
