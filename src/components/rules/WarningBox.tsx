import { AlertTriangle } from "lucide-react";
import { ReactNode } from "react";

interface WarningBoxProps {
  title?: string;
  children: ReactNode;
}

export function WarningBox({ title = "注意事項", children }: WarningBoxProps) {
  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg my-6">
      <div className="flex items-center gap-2 text-yellow-700 font-semibold mb-2">
        <AlertTriangle className="h-4 w-4" />
        <span>{title}</span>
      </div>
      <div className="text-yellow-800 text-sm space-y-1">
        {children}
      </div>
    </div>
  );
}
