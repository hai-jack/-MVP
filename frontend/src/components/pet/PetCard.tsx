"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Calendar, Heart } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import type { Pet } from "@/types/database";
import FavoriteButton from "@/components/shared/FavoriteButton";

interface PetCardProps {
  pet: Pet;
  index?: number;
}

const speciesEmoji: Record<string, string> = {
  dog: "🐕",
  cat: "🐱",
  rabbit: "🐰",
  bird: "🐦",
  other: "🐾",
};

const speciesLabel: Record<string, string> = {
  dog: "狗狗",
  cat: "猫咪",
  rabbit: "兔子",
  bird: "鸟类",
  other: "其他",
};

function getAgeText(months: number | null): string {
  if (!months) return "未知";
  if (months < 12) return `${months}个月`;
  const years = Math.floor(months / 12);
  const remaining = months % 12;
  return remaining > 0 ? `${years}岁${remaining}个月` : `${years}岁`;
}

function PetStatusBadge({ status }: { status: Pet["status"] }) {
  let badgeColor = "bg-green-100 text-green-700";
  let badgeText = "待领养";

  switch (status) {
    case "available":
      badgeColor = "bg-green-100 text-green-700 border-green-200";
      badgeText = "待领养";
      break;
    case "applying":
      badgeColor = "bg-blue-100 text-blue-700 border-blue-200";
      badgeText = "申请中";
      break;
    case "reserved":
      badgeColor = "bg-orange-100 text-orange-700 border-orange-200";
      badgeText = "已预定";
      break;
    case "adopted":
      badgeColor = "bg-purple-100 text-purple-700 border-purple-200";
      badgeText = "已领养";
      break;
    case "archived":
      badgeColor = "bg-slate-100 text-slate-700 border-slate-200";
      badgeText = "已下架";
      break;
  }

  return (
    <div className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${badgeColor} backdrop-blur-md shadow-sm flex items-center gap-1.5`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75"></span>
      {badgeText}
    </div>
  );
}

export default function PetCard({ pet, index = 0 }: PetCardProps) {
  const photoUrl = pet.photos?.[0] || "/placeholder-pet.jpg";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/pets/${pet.id}`}>
        <Card hover>
          {/* Image */}
          <div className="relative aspect-[4/3] overflow-hidden bg-surface-hover">
            <img
              src={photoUrl}
              alt={pet.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              <Badge variant="primary">
                {speciesEmoji[pet.species]} {speciesLabel[pet.species]}
              </Badge>
              <PetStatusBadge status={pet.status} />
            </div>
            <div className="absolute top-3 right-3" onClick={(e) => e.preventDefault()}>
              <FavoriteButton petId={pet.id} />
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold truncate">{pet.name}</h3>
              {pet.gender && (
                <span
                  className={`text-sm ${
                    pet.gender === "male" ? "text-blue-500" : "text-pink-500"
                  }`}
                >
                  {pet.gender === "male" ? "♂" : "♀"}
                </span>
              )}
            </div>

            {pet.breed && (
              <p className="text-sm text-muted mb-2">{pet.breed}</p>
            )}

            <div className="flex items-center gap-4 text-xs text-muted">
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {getAgeText(pet.age_months)}
              </span>
              {pet.location && (
                <span className="flex items-center gap-1">
                  <MapPin size={12} />
                  {pet.location}
                </span>
              )}
            </div>

            {/* Health tags */}
            <div className="flex gap-1.5 mt-3">
              {pet.vaccinated && (
                <Badge variant="success">已疫苗</Badge>
              )}
              {pet.neutered && (
                <Badge variant="secondary">已绝育</Badge>
              )}
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
