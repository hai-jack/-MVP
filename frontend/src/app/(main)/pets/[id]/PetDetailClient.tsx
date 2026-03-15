"use client";

import React, { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Heart,
  Shield,
  Syringe,
  Scissors,
  ChevronLeft,
  ChevronRight,
  User,
  Phone,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import FavoriteButton from "@/components/shared/FavoriteButton";
import AdoptionForm from "@/components/pet/AdoptionForm";
import type { Pet, UserProfile } from "@/types/database";

interface PetDetailClientProps {
  pet: Pet & { publisher?: UserProfile & { phone?: string } };
  currentUser: UserProfile | null;
  initialFavorited: boolean;
}

const speciesLabel: Record<string, string> = {
  dog: "🐕 狗狗",
  cat: "🐱 猫咪",
  rabbit: "🐰 兔子",
  bird: "🐦 鸟类",
  other: "🐾 其他",
};

const sizeLabel: Record<string, string> = {
  small: "小型",
  medium: "中型",
  large: "大型",
};

function getAgeText(months: number | null): string {
  if (!months) return "未知";
  if (months < 12) return `${months}个月`;
  const years = Math.floor(months / 12);
  const remaining = months % 12;
  return remaining > 0 ? `${years}岁${remaining}个月` : `${years}岁`;
}

export default function PetDetailClient({
  pet,
  currentUser,
  initialFavorited,
}: PetDetailClientProps) {
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const photos = pet.photos?.length > 0 ? pet.photos : ["/placeholder-pet.jpg"];

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => {
    if (emblaApi) emblaApi.scrollTo(index);
  }, [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCurrentPhoto(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link
        href="/pets"
        className="inline-flex items-center gap-2 text-muted hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        返回列表
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Photo Gallery */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface-hover">
            {/* Embla Viewport */}
            <div className="overflow-hidden h-full" ref={emblaRef}>
              <div className="flex h-full touch-pan-y">
                {photos.map((photo, i) => (
                  <div className="flex-[0_0_100%] min-w-0 h-full relative" key={i}>
                    <img
                      src={photo}
                      alt={`${pet.name} - photo ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            {photos.length > 1 && (
              <>
                <button
                  onClick={scrollPrev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-black/50 hover:bg-white dark:hover:bg-black/70 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={scrollNext}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-black/50 hover:bg-white dark:hover:bg-black/70 transition-colors cursor-pointer"
                >
                  <ChevronRight size={20} />
                </button>

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                  {photos.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => scrollTo(i)}
                      className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                        i === currentPhoto
                          ? "bg-white w-6"
                          : "bg-white/50 hover:bg-white/75"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            <div className="absolute top-3 right-3">
              <FavoriteButton petId={pet.id} initialFavorited={initialFavorited} />
            </div>
          </div>

          {/* Thumbnails */}
          {photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {photos.map((photo, i) => (
                <button
                  key={i}
                  onClick={() => scrollTo(i)}
                  className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    i === currentPhoto
                      ? "border-primary shadow-sm"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={photo}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Pet Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div>
            <div className="flex items-start justify-between mb-2">
              <h1 className="text-3xl font-bold">{pet.name}</h1>
              <Badge variant="primary" className="text-sm">
                {speciesLabel[pet.species]}
              </Badge>
            </div>
            {pet.breed && (
              <p className="text-lg text-muted">{pet.breed}</p>
            )}
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                icon: Calendar,
                label: "年龄",
                value: getAgeText(pet.age_months),
              },
              {
                icon: User,
                label: "性别",
                value: pet.gender === "male" ? "♂ 公" : pet.gender === "female" ? "♀ 母" : "未知",
              },
              {
                icon: Shield,
                label: "体型",
                value: pet.size ? sizeLabel[pet.size] : "未知",
              },
              {
                icon: MapPin,
                label: "地区",
                value: pet.location || "未知",
              },
            ].map((info) => (
              <div
                key={info.label}
                className="flex items-center gap-3 p-3 bg-surface rounded-xl border border-border"
              >
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <info.icon size={16} />
                </div>
                <div>
                  <p className="text-xs text-muted">{info.label}</p>
                  <p className="font-medium text-sm">{info.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Health Status */}
          <div className="flex flex-wrap gap-3">
            {pet.vaccinated && (
              <div className="flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 rounded-xl text-green-700 dark:text-green-400 text-sm">
                <Syringe size={16} />
                已接种疫苗
              </div>
            )}
            {pet.neutered && (
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-700 dark:text-blue-400 text-sm">
                <Scissors size={16} />
                已绝育
              </div>
            )}
            {pet.health_status && (
              <div className="flex items-center gap-2 px-3 py-2 bg-surface rounded-xl border border-border text-sm">
                <Shield size={16} className="text-muted" />
                {pet.health_status}
              </div>
            )}
          </div>

          {/* Description */}
          {pet.description && (
            <div>
              <h3 className="font-semibold mb-2">关于 {pet.name}</h3>
              <p className="text-muted leading-relaxed whitespace-pre-wrap">
                {pet.description}
              </p>
            </div>
          )}

          {/* Publisher Info */}
          {pet.publisher && (
            <div className="p-4 bg-surface rounded-xl border border-border">
              <h3 className="font-semibold mb-3">发布者信息</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold overflow-hidden">
                  {pet.publisher.avatar_url ? (
                    <img
                      src={pet.publisher.avatar_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (pet.publisher.full_name?.[0] || "U").toUpperCase()
                  )}
                </div>
                <div>
                  <p className="font-medium">
                    {pet.publisher.full_name || "匿名用户"}
                  </p>
                  {pet.publisher.phone && (
                    <p className="text-sm text-muted flex items-center gap-1">
                      <Phone size={12} />
                      {pet.publisher.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="sticky bottom-4">
            {pet.status === "available" ? (
              currentUser ? (
                <Button
                  size="lg"
                  className="w-full animate-pulse-glow"
                  icon={<Heart size={20} />}
                  onClick={() => setShowApplyModal(true)}
                >
                  申请领养 {pet.name}
                </Button>
              ) : (
                <Link href={`/login?redirect=/pets/${pet.id}`} className="block">
                  <Button size="lg" className="w-full" icon={<Heart size={20} />}>
                    登录后申请领养
                  </Button>
                </Link>
              )
            ) : (
              <Button size="lg" className="w-full" disabled>
                {pet.status === "adopted" ? "已被领养" : "领养审核中"}
              </Button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Adoption Form Modal */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title={`申请领养 ${pet.name}`}
        size="lg"
      >
        <AdoptionForm
          petId={pet.id}
          publisherId={pet.publisher_id}
          onSuccess={() => setShowApplyModal(false)}
        />
      </Modal>
    </div>
  );
}
