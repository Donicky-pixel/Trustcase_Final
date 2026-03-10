import { cn } from "@/lib/utils";

export type FreelancerRole = 
  | "frontend" 
  | "backend" 
  | "fullstack" 
  | "ui_ux" 
  | "pm" 
  | "devops" 
  | "qa";

const roleOptions: { value: FreelancerRole | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "fullstack", label: "Full-stack" },
  { value: "ui_ux", label: "UI/UX" },
  { value: "pm", label: "PM" },
  { value: "devops", label: "DevOps" },
  { value: "qa", label: "QA" },
];

interface RoleFilterProps {
  selectedRole: FreelancerRole | "all";
  onRoleChange: (role: FreelancerRole | "all") => void;
}

export function RoleFilter({ selectedRole, onRoleChange }: RoleFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {roleOptions.map((option) => (
        <button
          key={option.value}
          onClick={() => onRoleChange(option.value)}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium transition-all",
            selectedRole === option.value
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export const roleLabels: Record<FreelancerRole, string> = {
  frontend: "前端工程師",
  backend: "後端工程師",
  fullstack: "全端工程師",
  ui_ux: "UI/UX 設計師",
  pm: "專案經理",
  devops: "DevOps 工程師",
  qa: "測試工程師",
};
