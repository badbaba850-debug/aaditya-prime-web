import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  showTagline?: boolean;
  darkSurface?: boolean;
  brandName?: string;
  logoLetter?: string;
  tagline?: string;
}

export function BrandLogo({
  href = "/",
  compact = false,
  showTagline = true,
  darkSurface = false,
  brandName = "Aaditya Prime",
  logoLetter = "A",
  tagline = "Padho Prime. Jeeto Prime.",
}: BrandLogoProps) {
  const parts = brandName.trim().split(/\s+/);
  const firstWord = parts[0] || "Aaditya";
  const restWords = parts.slice(1).join(" ");

  const content = (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#111111] bg-[#D92D20] text-xl font-black text-white">
        {logoLetter || "A"}
      </div>
      <div className="flex flex-col leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-extrabold tracking-tight ${
              darkSurface ? "text-white" : "text-[#111111]"
            } ${compact ? "text-base sm:text-lg" : "text-lg sm:text-xl"}`}
          >
            {firstWord}{" "}
            {restWords && <span className="text-[#D92D20]">{restWords}</span>}
          </span>
        </div>
        {showTagline && (
          <span
            className={`text-[11px] font-semibold tracking-wide ${
              darkSurface ? "text-white" : "text-[#111111]"
            }`}
          >
            {tagline}
          </span>
        )}
      </div>
    </div>
  );

  if (!href) return content;

  return (
    <Link href={href} className="focus:outline-none">
      {content}
    </Link>
  );
}
