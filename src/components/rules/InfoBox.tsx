import { Info } from "lucide-react";
import { ReactNode } from "react";

interface InfoBoxProps {
  title?: string;
  children: ReactNode;
}

export function InfoBox({ title = "重點摘要", children }: InfoBoxProps) {
  return (
    <div className="bg-primary/5 border-l-4 border-primary p-4 rounded-r-lg my-6">
      <div className="flex items-center gap-2 text-primary font-semibold mb-2">
        <Info className="h-4 w-4" />
        <span>{title}</span>
      </div>
      <div className="text-foreground/80 text-sm space-y-1">
        {children}
      </div>
    </div>
  );
}
