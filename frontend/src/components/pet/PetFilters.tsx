"use client";

import React from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import Input from "@/components/ui/Input";
import { Select } from "@/components/ui/Input";
import type { PetFilters } from "@/types/database";

interface PetFiltersProps {
  filters: PetFilters;
  onFiltersChange: (filters: PetFilters) => void;
}

export default function PetFiltersComponent({
  filters,
  onFiltersChange,
}: PetFiltersProps) {
  const handleChange = (key: keyof PetFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined,
    });
  };

  return (
    <div className="bg-surface rounded-2xl border border-border p-5 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <SlidersHorizontal size={18} className="text-primary" />
        <h3 className="font-semibold">筛选条件</h3>
      </div>

      <Input
        placeholder="搜索宠物名称、品种..."
        icon={<Search size={16} />}
        value={filters.search || ""}
        onChange={(e) => handleChange("search", e.target.value)}
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Select
          label="种类"
          value={filters.species || ""}
          onChange={(e) => handleChange("species", e.target.value)}
          options={[
            { value: "dog", label: "🐕 狗狗" },
            { value: "cat", label: "🐱 猫咪" },
            { value: "rabbit", label: "🐰 兔子" },
            { value: "bird", label: "🐦 鸟类" },
            { value: "other", label: "🐾 其他" },
          ]}
          placeholder="全部种类"
        />

        <Select
          label="性别"
          value={filters.gender || ""}
          onChange={(e) => handleChange("gender", e.target.value)}
          options={[
            { value: "male", label: "♂ 公" },
            { value: "female", label: "♀ 母" },
          ]}
          placeholder="全部性别"
        />

        <Select
          label="体型"
          value={filters.size || ""}
          onChange={(e) => handleChange("size", e.target.value)}
          options={[
            { value: "small", label: "小型" },
            { value: "medium", label: "中型" },
            { value: "large", label: "大型" },
          ]}
          placeholder="全部体型"
        />

        <Input
          label="地区"
          placeholder="例: 北京"
          value={filters.location || ""}
          onChange={(e) => handleChange("location", e.target.value)}
        />
      </div>
    </div>
  );
}
