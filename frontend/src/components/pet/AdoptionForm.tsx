"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import Input, { Textarea, Select } from "@/components/ui/Input";
import { submitApplication } from "@/actions/applications";

interface AdoptionFormProps {
  petId: string;
  publisherId: string;
  onSuccess?: () => void;
}

export default function AdoptionForm({
  petId,
  publisherId,
  onSuccess,
}: AdoptionFormProps) {
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("pet_id", petId);
    formData.set("publisher_id", publisherId);

    startTransition(async () => {
      const result = await submitApplication(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setSubmitted(true);
        setTimeout(() => {
          onSuccess?.();
          router.push("/applications");
        }, 2000);
      }
    });
  };

  if (submitted) {
    return (
      <div className="text-center py-8">
        <CheckCircle size={48} className="mx-auto text-secondary mb-4" />
        <h3 className="text-lg font-bold mb-2">申请已提交！</h3>
        <p className="text-muted">发布者将尽快审核你的申请，请耐心等待。</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm">
          {error}
        </div>
      )}

      <Select
        name="living_situation"
        label="居住环境"
        placeholder="请选择"
        options={[
          { value: "apartment", label: "公寓" },
          { value: "house", label: "独栋住宅" },
          { value: "villa", label: "别墅（带院子）" },
          { value: "other", label: "其他" },
        ]}
        required
      />

      <Select
        name="has_other_pets"
        label="是否有其他宠物"
        placeholder="请选择"
        options={[
          { value: "false", label: "没有" },
          { value: "true", label: "有" },
        ]}
        required
      />

      <Select
        name="experience"
        label="养宠经验"
        placeholder="请选择"
        options={[
          { value: "none", label: "没有经验" },
          { value: "beginner", label: "有一些经验（1-2年）" },
          { value: "experienced", label: "有丰富经验（3年以上）" },
        ]}
        required
      />

      <Textarea
        name="reason"
        label="想要领养的原因"
        placeholder="请告诉我们你为什么想领养这只宠物..."
        required
      />

      <Textarea
        name="message"
        label="补充说明（选填）"
        placeholder="还有什么想让发布者知道的..."
      />

      <Button type="submit" loading={isPending} className="w-full" size="lg">
        提交申请
      </Button>
    </form>
  );
}
