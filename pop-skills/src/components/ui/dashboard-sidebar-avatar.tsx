"use client";

import Image from "next/image";
import { useState } from "react";
import { GrayCameraIcon } from "@/components/ui/profile-avatar-circle";

function remoteImageUnoptimized(src: string): boolean {
  return (
    src.endsWith(".svg") ||
    src.includes("googleusercontent") ||
    src.includes("dicebear.com") ||
    src.includes("supabase.co")
  );
}

type Props = {
  imageUrl?: string | null;
  /** Smaller avatar for dense lists (team rows, tables) */
  size?: "sm" | "md";
};

export function DashboardSidebarAvatar({ imageUrl, size = "md" }: Props) {
  const [failed, setFailed] = useState(false);
  const src = imageUrl?.trim() ?? "";
  const box = size === "sm" ? "size-9" : "size-8";
  const px = size === "sm" ? 36 : 32;
  const camera = size === "sm" ? 20 : 18;

  if (!src || failed) {
    return (
      <span
        className={`flex ${box} shrink-0 items-center justify-center rounded-full bg-[#E2E8F0]`}
        aria-hidden
      >
        <GrayCameraIcon size={camera} />
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt=""
      width={px}
      height={px}
      unoptimized={remoteImageUnoptimized(src)}
      className={`${box} shrink-0 rounded-full border border-[#E4E4E7] bg-white object-cover`}
      onError={() => setFailed(true)}
    />
  );
}
