import Image from "next/image";
import Link from "next/link";

export function GrayCameraIcon({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="text-[#64748B]" aria-hidden>
      <path
        d="M12 16.5C13.933 16.5 15.5 14.933 15.5 13C15.5 11.067 13.933 9.5 12 9.5C10.067 9.5 8.5 11.067 8.5 13C8.5 14.933 10.067 16.5 12 16.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M5.5 8.5H6.5L8 6H16L17.5 8.5H18.5C19.3284 8.5 20 9.17157 20 10V18.5C20 19.3284 19.3284 20 18.5 20H5.5C4.67157 20 4 19.3284 4 18.5V10C4 9.17157 4.67157 8.5 5.5 8.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type ProfileAvatarCircleProps = {
  imageUrl?: string | null;
  href?: string;
  ariaLabel: string;
  sizeClass?: string;
  placeholderClassName?: string;
  imageClassName?: string;
};

export function ProfileAvatarCircle({
  imageUrl,
  href,
  ariaLabel,
  sizeClass = "size-20",
  placeholderClassName = "bg-[#E2E8F0]/90 ring-2 ring-white/50",
  imageClassName = "ring-2 ring-white/30",
}: ProfileAvatarCircleProps) {
  const src = imageUrl?.trim() ?? "";
  const hasImage = src.length > 0;

  const inner = hasImage ? (
    <Image
      src={src}
      alt=""
      width={80}
      height={80}
      unoptimized={src.endsWith(".svg") || src.includes("googleusercontent")}
      className={`${sizeClass} shrink-0 rounded-full object-cover ${imageClassName}`}
    />
  ) : (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full transition ${placeholderClassName}`}
      aria-hidden
    >
      <GrayCameraIcon size={sizeClass === "size-20" ? 34 : 28} />
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group shrink-0 rounded-full transition hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80"
        aria-label={ariaLabel}
      >
        {inner}
      </Link>
    );
  }

  return inner;
}
