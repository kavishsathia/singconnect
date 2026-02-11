"use client";

import { generateAvatarGradient, getInitials } from "@/lib/utils";

interface AvatarProps {
  src?: string | null;
  name: string;
  id: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeMap = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-12 h-12 text-base",
  xl: "w-16 h-16 text-lg",
};

export function Avatar({ src, name, id, size = "md", className = "" }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeMap[size]} rounded-full object-cover border border-border/50 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeMap[size]} rounded-full flex items-center justify-center font-medium text-white/90 border border-white/20 ${className}`}
      style={{ background: generateAvatarGradient(id) }}
    >
      {getInitials(name)}
    </div>
  );
}
