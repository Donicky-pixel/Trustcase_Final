import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** 預設 36 */
  height?: number;
  /** 圖片 alt */
  alt?: string;
  /** 是否顯示文字（如果你未來想保留 trustcase 文字） */
  showText?: boolean;
};

export function Logo({
  className,
  height = 36,
  alt = "trustcase logo",
}: LogoProps) {
  // 你放在 public/brand/logo.png
  const src = "/brand/logo.png";

  return (
    <img
      src={src}
      alt={alt}
      style={{ height }}
      className={cn("w-auto select-none", className)}
      draggable={false}
    />
  );
}