"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Upload, Plus, X, Image as ImageIcon, CheckCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import Input, { Textarea, Select } from "@/components/ui/Input";
import { createPet } from "@/actions/pets";

export default function NewPetPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    const combined = [...files, ...newFiles].slice(0, 6); // Max 6 photos
    setFiles(combined);
    setPreviewUrls(combined.map((f) => URL.createObjectURL(f)));
  };

  const removePhoto = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    setPreviewUrls(newFiles.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    // Remove existing photos entries and add our files
    formData.delete("photos");
    files.forEach((file) => formData.append("photos", file));

    startTransition(async () => {
      const result = await createPet(formData);
      if (result.error) {
        setError(result.error);
      } else {
        router.push("/dashboard");
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold">发布待领养宠物</h1>
          <p className="text-muted mt-1">填写以下信息，帮助毛孩子找到温暖的家</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">
              宠物照片（最多6张）
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {previewUrls.map((url, i) => (
                <div
                  key={i}
                  className="relative aspect-square rounded-xl overflow-hidden border border-border group"
                >
                  <img
                    src={url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {previewUrls.length < 6 && (
                <label className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary flex flex-col items-center justify-center cursor-pointer transition-colors">
                  <Upload size={20} className="text-muted mb-1" />
                  <span className="text-xs text-muted">上传</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input name="name" label="宠物名称" placeholder="例: 小花" required />
            <Select
              name="species"
              label="种类"
              placeholder="请选择"
              options={[
                { value: "dog", label: "🐕 狗狗" },
                { value: "cat", label: "🐱 猫咪" },
                { value: "rabbit", label: "🐰 兔子" },
                { value: "bird", label: "🐦 鸟类" },
                { value: "other", label: "🐾 其他" },
              ]}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input name="breed" label="品种" placeholder="例: 金毛" />
            <Input
              name="age_months"
              label="年龄（月）"
              type="number"
              placeholder="例: 12"
              min="0"
            />
            <Select
              name="gender"
              label="性别"
              placeholder="请选择"
              options={[
                { value: "male", label: "♂ 公" },
                { value: "female", label: "♀ 母" },
                { value: "unknown", label: "未知" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              name="size"
              label="体型"
              placeholder="请选择"
              options={[
                { value: "small", label: "小型" },
                { value: "medium", label: "中型" },
                { value: "large", label: "大型" },
              ]}
            />
            <Input name="color" label="毛色" placeholder="例: 黄色" />
            <Input name="location" label="所在地区" placeholder="例: 北京朝阳" />
          </div>

          <Textarea
            name="description"
            label="宠物介绍"
            placeholder="描述一下这只宠物的性格、习惯等..."
          />

          <Input
            name="health_status"
            label="健康状况"
            placeholder="例: 健康良好"
          />

          {/* Checkboxes */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="vaccinated"
                value="true"
                className="w-4 h-4 rounded accent-primary"
              />
              <span className="text-sm">已接种疫苗</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="neutered"
                value="true"
                className="w-4 h-4 rounded accent-primary"
              />
              <span className="text-sm">已绝育</span>
            </label>
          </div>

          <Button
            type="submit"
            loading={isPending}
            size="lg"
            className="w-full"
            icon={<Plus size={18} />}
          >
            发布宠物
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
