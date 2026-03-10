import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ServiceSettings, WorkAvailability } from "@/types/profile";
import { workAvailabilityLabels } from "@/types/profile";

interface ServiceInfoTabProps {
  settings: ServiceSettings | null;
  onSave: (data: Partial<ServiceSettings>) => void;
  isSaving: boolean;
}

const hoursPerWeekOptions = [
  "1-10",
  "10-20",
  "20-30",
  "30-40",
  "40+",
];

const timezoneOptions = [
  { value: "Asia/Taipei", label: "UTC+8 (台北)" },
  { value: "Asia/Tokyo", label: "UTC+9 (東京)" },
  { value: "Asia/Shanghai", label: "UTC+8 (上海)" },
  { value: "America/Los_Angeles", label: "UTC-8 (洛杉磯)" },
  { value: "America/New_York", label: "UTC-5 (紐約)" },
  { value: "Europe/London", label: "UTC+0 (倫敦)" },
];

export function ServiceInfoTab({ settings, onSave, isSaving }: ServiceInfoTabProps) {
  const [availability, setAvailability] = useState<WorkAvailability>(
    settings?.availability || "available"
  );
  const [hourlyRateMin, setHourlyRateMin] = useState(
    settings?.hourly_rate_min?.toString() || ""
  );
  const [hourlyRateMax, setHourlyRateMax] = useState(
    settings?.hourly_rate_max?.toString() || ""
  );
  const [projectBudgetMin, setProjectBudgetMin] = useState(
    settings?.project_budget_min?.toString() || ""
  );
  const [acceptFixedPrice, setAcceptFixedPrice] = useState(
    settings?.accept_fixed_price ?? true
  );
  const [acceptHourly, setAcceptHourly] = useState(
    settings?.accept_hourly ?? true
  );
  const [acceptLongTerm, setAcceptLongTerm] = useState(
    settings?.accept_long_term ?? false
  );
  const [hoursPerWeek, setHoursPerWeek] = useState(
    settings?.hours_per_week || "20-30"
  );

  useEffect(() => {
    if (settings) {
      setAvailability(settings.availability);
      setHourlyRateMin(settings.hourly_rate_min?.toString() || "");
      setHourlyRateMax(settings.hourly_rate_max?.toString() || "");
      setProjectBudgetMin(settings.project_budget_min?.toString() || "");
      setAcceptFixedPrice(settings.accept_fixed_price);
      setAcceptHourly(settings.accept_hourly);
      setAcceptLongTerm(settings.accept_long_term);
      setHoursPerWeek(settings.hours_per_week);
    }
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      availability,
      hourly_rate_min: hourlyRateMin ? parseInt(hourlyRateMin) : null,
      hourly_rate_max: hourlyRateMax ? parseInt(hourlyRateMax) : null,
      project_budget_min: projectBudgetMin ? parseInt(projectBudgetMin) : null,
      accept_fixed_price: acceptFixedPrice,
      accept_hourly: acceptHourly,
      accept_long_term: acceptLongTerm,
      hours_per_week: hoursPerWeek,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Availability Status */}
      <div className="space-y-4">
        <Label>接案狀態</Label>
        <RadioGroup
          value={availability}
          onValueChange={(v) => setAvailability(v as WorkAvailability)}
          className="space-y-2"
        >
          {Object.entries(workAvailabilityLabels).map(([value, label]) => (
            <div key={value} className="flex items-center space-x-2">
              <RadioGroupItem value={value} id={value} />
              <Label htmlFor={value} className="font-normal cursor-pointer">
                {label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {/* Hourly Rate Range */}
      <div className="space-y-4">
        <Label>時薪範圍</Label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">NT$</span>
          <Input
            type="number"
            value={hourlyRateMin}
            onChange={(e) => setHourlyRateMin(e.target.value)}
            placeholder="最低"
            className="w-28"
          />
          <span className="text-gray-400">~</span>
          <span className="text-sm text-gray-500">NT$</span>
          <Input
            type="number"
            value={hourlyRateMax}
            onChange={(e) => setHourlyRateMax(e.target.value)}
            placeholder="最高"
            className="w-28"
          />
        </div>
      </div>

      {/* Project Budget Minimum */}
      <div className="space-y-2">
        <Label>專案預算範圍</Label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">最低：NT$</span>
          <Input
            type="number"
            value={projectBudgetMin}
            onChange={(e) => setProjectBudgetMin(e.target.value)}
            placeholder="30000"
            className="w-32"
          />
        </div>
      </div>

      {/* Project Types */}
      <div className="space-y-4">
        <Label>可接案類型</Label>
        <div className="space-y-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={acceptFixedPrice}
              onCheckedChange={(c) => setAcceptFixedPrice(c === true)}
            />
            <span className="text-sm">固定價格專案</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={acceptHourly}
              onCheckedChange={(c) => setAcceptHourly(c === true)}
            />
            <span className="text-sm">時薪計費專案</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={acceptLongTerm}
              onCheckedChange={(c) => setAcceptLongTerm(c === true)}
            />
            <span className="text-sm">長期合作</span>
          </label>
        </div>
      </div>

      {/* Hours Per Week */}
      <div className="space-y-2">
        <Label>每週可投入時數</Label>
        <Select value={hoursPerWeek} onValueChange={setHoursPerWeek}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="選擇時數" />
          </SelectTrigger>
          <SelectContent>
            {hoursPerWeekOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {option} 小時
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "儲存中..." : "儲存變更"}
        </Button>
      </div>
    </form>
  );
}
