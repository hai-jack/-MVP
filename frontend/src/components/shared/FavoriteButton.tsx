"use client";

import React, { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { toggleFavorite } from "@/actions/favorites";

interface FavoriteButtonProps {
  petId: string;
  initialFavorited?: boolean;
  size?: number;
}

export default function FavoriteButton({
  petId,
  initialFavorited = false,
  size = 20,
}: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      const result = await toggleFavorite(petId);
      if (!result.error && result.favorited !== undefined) {
        setFavorited(result.favorited);
      }
    });
  };

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      onClick={handleToggle}
      disabled={isPending}
      className={`
        p-2 rounded-full transition-colors duration-200 cursor-pointer flex items-center justify-center
        ${favorited
          ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
          : "bg-surface/80 text-muted hover:text-red-500 backdrop-blur-sm"
        }
        ${isPending ? "opacity-50" : ""}
      `}
      aria-label={favorited ? "取消收藏" : "收藏"}
    >
      <motion.div
        animate={favorited ? { scale: [1, 1.3, 1] } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <Heart
          size={size}
          className={favorited ? "fill-current" : ""}
        />
      </motion.div>
    </motion.button>
  );
}
