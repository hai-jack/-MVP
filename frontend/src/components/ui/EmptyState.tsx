import React from "react";
import { SearchX, FolderOpen, HeartCrack } from "lucide-react";
import { motion } from "framer-motion";

type EmptyType = "search" | "data" | "favorite" | "default";

interface EmptyStateProps {
  type?: EmptyType;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({ type = "default", title, description, action }: EmptyStateProps) {
  const Icon = type === "search" ? SearchX : type === "data" ? FolderOpen : type === "favorite" ? HeartCrack : FolderOpen;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border border-dashed border-border bg-surface/50"
    >
      <div className="w-24 h-24 mb-6 rounded-full bg-primary/10 flex items-center justify-center text-primary relative">
        <Icon size={48} strokeWidth={1.5} />
        {/* Subtle decorative dot */}
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-secondary-light border-2 border-surface animate-bounce" />
      </div>
      <h3 className="text-xl font-bold mb-2 text-foreground">{title}</h3>
      {description && (
        <p className="text-muted max-w-sm mx-auto mb-6">{description}</p>
      )}
      {action && (
        <div>{action}</div>
      )}
    </motion.div>
  );
}
