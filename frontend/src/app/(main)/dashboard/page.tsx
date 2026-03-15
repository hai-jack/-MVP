"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Plus,
  PawPrint,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
  Trash2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Input";
import { getMyPets, deletePet } from "@/actions/pets";
import {
  getApplicationsForPublisher,
  reviewApplication,
} from "@/actions/applications";
import type { Pet, AdoptionApplication, UserProfile } from "@/types/database";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"pets" | "applications">("pets");
  const [pets, setPets] = useState<Pet[]>([]);
  const [applications, setApplications] = useState<AdoptionApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [reviewModal, setReviewModal] = useState<{
    id: string;
    action: "approved" | "rejected";
  } | null>(null);
  const [reviewNote, setReviewNote] = useState("");

  useEffect(() => {
    const load = async () => {
      const [petsResult, appsResult] = await Promise.all([
        getMyPets(),
        getApplicationsForPublisher(),
      ]);
      setPets(petsResult.data as Pet[]);
      setApplications(appsResult.data as AdoptionApplication[]);
      setLoading(false);
    };
    load();
  }, []);

  const handleDeletePet = (id: string) => {
    if (!confirm("确定要删除这个宠物信息吗？")) return;
    startTransition(async () => {
      const result = await deletePet(id);
      if (!result.error) {
        setPets((prev) => prev.filter((p) => p.id !== id));
      }
    });
  };

  const handleReview = () => {
    if (!reviewModal) return;
    startTransition(async () => {
      const result = await reviewApplication(
        reviewModal.id,
        reviewModal.action,
        reviewNote
      );
      if (!result.error) {
        setApplications((prev) =>
          prev.map((app) =>
            app.id === reviewModal.id
              ? { ...app, status: reviewModal.action }
              : app
          )
        );
      }
      setReviewModal(null);
      setReviewNote("");
    });
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <Loader2 className="animate-spin text-primary mx-auto" size={32} />
      </div>
    );
  }

  const pendingApps = applications.filter((a) => a.status === "pending");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <LayoutDashboard className="text-primary" />
            管理面板
          </h1>
          <p className="text-muted mt-1">管理你发布的宠物和领养申请</p>
        </div>
        <Link href="/pets/new">
          <Button icon={<Plus size={16} />}>发布宠物</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "已发布宠物", value: pets.length, icon: PawPrint, color: "text-primary" },
          { label: "待审核申请", value: pendingApps.length, icon: Clock, color: "text-amber-500" },
          {
            label: "已通过",
            value: applications.filter((a) => a.status === "approved").length,
            icon: CheckCircle,
            color: "text-green-500",
          },
          {
            label: "已拒绝",
            value: applications.filter((a) => a.status === "rejected").length,
            icon: XCircle,
            color: "text-red-500",
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className="p-4 flex items-center gap-3">
              <stat.icon size={24} className={stat.color} />
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-hover rounded-xl p-1 mb-6 w-fit">
        {(["pets", "applications"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              activeTab === tab
                ? "bg-surface shadow-sm text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {tab === "pets" ? `宠物 (${pets.length})` : `申请 (${applications.length})`}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === "pets" ? (
        <div className="space-y-3">
          {pets.length > 0 ? (
            pets.map((pet, i) => (
              <motion.div
                key={pet.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-surface rounded-xl border border-border p-4 flex items-center gap-4"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-surface-hover flex-shrink-0">
                  {pet.photos?.[0] ? (
                    <img src={pet.photos[0]} alt={pet.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">🐾</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{pet.name}</h3>
                  <p className="text-xs text-muted">
                    {new Date(pet.created_at).toLocaleDateString("zh-CN")}
                  </p>
                </div>
                <Badge
                  variant={
                    pet.status === "available"
                      ? "success"
                      : pet.status === "adopted"
                      ? "primary"
                      : "warning"
                  }
                >
                  {pet.status === "available"
                    ? "可领养"
                    : pet.status === "adopted"
                    ? "已领养"
                    : "审核中"}
                </Badge>
                <div className="flex gap-2">
                  <Link href={`/pets/${pet.id}`}>
                    <Button size="sm" variant="ghost" icon={<Eye size={14} />}>
                      查看
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Trash2 size={14} />}
                    onClick={() => handleDeletePet(pet.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    删除
                  </Button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-16 bg-surface rounded-2xl border border-border">
              <PawPrint size={48} className="mx-auto text-muted mb-4" />
              <h3 className="text-lg font-semibold mb-2">还没有发布宠物</h3>
              <Link href="/pets/new">
                <Button icon={<Plus size={16} />}>发布第一只宠物</Button>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {applications.length > 0 ? (
            applications.map((app, i) => {
              const pet = app.pet as any;
              const applicant = app.applicant as any;
              return (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-surface rounded-xl border border-border p-5"
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-bold overflow-hidden flex-shrink-0">
                        {applicant?.avatar_url ? (
                          <img src={applicant.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          (applicant?.full_name?.[0] || "U").toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold truncate">
                          {applicant?.full_name || "匿名用户"}
                        </p>
                        <p className="text-xs text-muted">
                          申请领养 <strong>{pet?.name}</strong> ·{" "}
                          {new Date(app.created_at).toLocaleDateString("zh-CN")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          app.status === "pending"
                            ? "warning"
                            : app.status === "approved"
                            ? "success"
                            : app.status === "rejected"
                            ? "danger"
                            : "default"
                        }
                      >
                        {app.status === "pending"
                          ? "待审核"
                          : app.status === "approved"
                          ? "已通过"
                          : app.status === "rejected"
                          ? "已拒绝"
                          : "已撤回"}
                      </Badge>

                      {app.status === "pending" && (
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setReviewModal({ id: app.id, action: "approved" })
                            }
                          >
                            通过
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              setReviewModal({ id: app.id, action: "rejected" })
                            }
                          >
                            拒绝
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {app.reason && (
                    <p className="text-sm text-muted mt-3 line-clamp-2">
                      <strong>领养原因：</strong>
                      {app.reason}
                    </p>
                  )}
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-16 bg-surface rounded-2xl border border-border">
              <FileText size={48} className="mx-auto text-muted mb-4" />
              <h3 className="text-lg font-semibold mb-2">暂无领养申请</h3>
              <p className="text-muted">当有人申请领养你的宠物时，会在这里显示。</p>
            </div>
          )}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={!!reviewModal}
        onClose={() => {
          setReviewModal(null);
          setReviewNote("");
        }}
        title={
          reviewModal?.action === "approved" ? "通过申请" : "拒绝申请"
        }
        size="sm"
      >
        <div className="space-y-4">
          <Textarea
            label="备注（选填）"
            placeholder="给申请者留言..."
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
          />
          <div className="flex gap-2">
            <Button
              onClick={handleReview}
              loading={isPending}
              variant={reviewModal?.action === "approved" ? "secondary" : "danger"}
              className="flex-1"
            >
              确认{reviewModal?.action === "approved" ? "通过" : "拒绝"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setReviewModal(null);
                setReviewNote("");
              }}
            >
              取消
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function FileText(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.size || 24}
      height={props.size || 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}
