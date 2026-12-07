"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  fallbackHref?: string;
  label?: string;
  onClickOverride?: () => void;
  variant?: "light" | "dark";
}

export function BackButton({
  fallbackHref = "/",
  label = "Back",
  onClickOverride,
  variant = "light",
}: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    if (onClickOverride) {
      onClickOverride();
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  const styles =
    variant === "dark"
      ? "border border-white bg-[#111111] text-white hover:bg-[#0A0A0A]"
      : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]";

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${styles}`}
    >
      <ArrowLeft className="h-4 w-4 text-[#D92D20]" />
      <span>{label}</span>
    </button>
  );
}
