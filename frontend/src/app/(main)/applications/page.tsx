"use client";

import React, { useState, useEffect, useTransition } from "react";
import { motion } from "framer-motion";
import { FileText, Clock, CheckCircle, XCircle, AlertCircle, Loader2 } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { getMyApplications, withdrawApplication } from "@/actions/applications";
import type { AdoptionApplication } from "@/types/database";

const statusConfig: Record<string, { label: string; variant: "warning" | "success" | "danger" | "default"; icon: typeof Clock }> = {
  pending: { label: "审核中", variant: "warning", icon: Clock },
  approved: { label: "已通过", variant: "success", icon: CheckCircle },
  rejected: { label: "未通过", variant: "danger", icon: XCircle },
  withdrawn: { label: "已撤回", variant: "default", icon: AlertCircle },
};

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<AdoptionApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const load = async () => {
      const { data } = await getMyApplications();
      setApplications(data as AdoptionApplication[]);
      setLoading(false);
    };
    load();
  }, []);

  const handleWithdraw = (id: string) => {
    startTransition(async () => {
      const result = await withdrawApplication(id);
      if (!result.error) {
        setApplications((prev) =>
          prev.map((app) =>
            app.id === id ? { ...app, status: "withdrawn" as const } : app
          )
        );
      }
    });
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Loader2 className="animate-spin text-primary mx-auto" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">我的申请</h1>
        <p className="text-muted mt-1">追踪你所有的领养申请状态</p>
      </div>

      {applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app, index) => {
            const config = statusConfig[app.status];
            const StatusIcon = config.icon;
            const pet = app.pet as any;

            return (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-surface rounded-2xl border border-border p-5 flex flex-col sm:flex-row gap-4"
              >
                {/* Pet image */}
                <div className="w-full sm:w-24 h-32 sm:h-24 rounded-xl overflow-hidden bg-surface-hover flex-shrink-0">
                  {pet?.photos?.[0] ? (
                    <img
                      src={pet.photos[0]}
                      alt={pet.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">
                      🐾
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-lg">{pet?.name || "未知宠物"}</h3>
                      <p className="text-sm text-muted">
                        申请时间：{new Date(app.created_at).toLocaleDateString("zh-CN")}
                      </p>
                    </div>
                    <Badge variant={config.variant}>
                      <StatusIcon size={12} className="mr-1" />
                      {config.label}
                    </Badge>
                  </div>

                  {app.reason && (
                    <p className="text-sm text-muted mt-2 line-clamp-2">
                      {app.reason}
                    </p>
                  )}

                  {app.reviewer_note && (
                    <p className="text-sm mt-2 p-2 bg-surface-hover rounded-lg">
                      💬 发布者：{app.reviewer_note}
                    </p>
                  )}

                  {app.status === "pending" && (
                    <div className="mt-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleWithdraw(app.id)}
                        loading={isPending}
                      >
                        撤回申请
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-surface rounded-2xl border border-border">
          <FileText size={48} className="mx-auto text-muted mb-4" />
          <h3 className="text-lg font-semibold mb-2">暂无申请记录</h3>
          <p className="text-muted">浏览宠物并提交你的第一份领养申请吧！</p>
        </div>
      )}
    </div>
  );
}
