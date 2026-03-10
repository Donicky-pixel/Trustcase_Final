import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
}

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
  hint: string;
} {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 2) {
    return {
      score,
      label: "弱",
      color: "bg-error",
      hint: "需包含更多字元類型",
    };
  } else if (score <= 4) {
    return {
      score,
      label: "中",
      color: "bg-warning",
      hint: "建議加入特殊符號",
    };
  } else {
    return {
      score,
      label: "強",
      color: "bg-success",
      hint: "密碼強度良好",
    };
  }
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) return null;

  const { score, label, color, hint } = getPasswordStrength(password);
  const percentage = Math.min((score / 6) * 100, 100);

  return (
    <div className="mt-2 space-y-1">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-300", color)}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span
          className={cn("text-caption font-medium", {
            "text-error": score <= 2,
            "text-warning": score > 2 && score <= 4,
            "text-success": score > 4,
          })}
        >
          {label}
        </span>
      </div>
      <p className="text-caption text-gray-500">{hint}</p>
    </div>
  );
}
