import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** 預設 36 */
  height?: number;
  /** 圖片 alt */
  alt?: string;
  /** 是否顯示文字（如果你未來想保留 trustcase 文字） */
  showText?: boolean;
  /** 展開顯示完整，收合只顯示盾牌（裁切左側） */
  variant?: "full" | "icon";
};

export function Logo({
  className,
  height = 36,
  alt = "trustcase logo",
  variant = "full",
}: LogoProps) {
  const src = "/brand/logo.png";

  // 收合：只顯示左邊盾牌（用裁切）
  if (variant === "icon") {
    return (
      <img
        src={src}
        alt={alt}
        width={height}
        height={height}
        style={{ width: height, height }}
        className={cn(
          "select-none object-cover object-left",
          className
        )}
        draggable={false}
      />
    );
  }

  // 展開：顯示完整圖（盾牌 + trustcase）
  return (
    <img
      src={src}
      alt={alt}
      style={{ height }}
      // className={cn("w-auto select-none", className)}
      className={cn("w-auto select-none object-contain", className)}
      draggable={false}
    />
  );
}