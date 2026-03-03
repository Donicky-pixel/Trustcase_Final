import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Upload } from "lucide-react";
import type { ExtendedProfile, FreelancerRole } from "@/types/profile";
import { freelancerRoleLabels } from "@/types/profile";

interface BasicInfoTabProps {
  profile: ExtendedProfile | null;
  freelancerRole: FreelancerRole | null;
  // 🛠️ 擴充 onSave 型別，讓外層可以接收到實體檔案 (avatar_file)
  onSave: (data: Partial<ExtendedProfile> & { freelancer_role?: FreelancerRole, avatar_file?: File }) => void;
  isSaving: boolean;
}

const locations = [
  "台北市", "新北市", "桃園市", "台中市", "台南市", "高雄市",
  "基隆市", "新竹市", "新竹縣", "苗栗縣", "彰化縣", "南投縣",
  "雲林縣", "嘉義市", "嘉義縣", "屏東縣", "宜蘭縣", "花蓮縣",
  "台東縣", "澎湖縣", "金門縣", "連江縣", "海外"
];

export function BasicInfoTab({ profile, freelancerRole, onSave, isSaving }: BasicInfoTabProps) {
  const [displayName, setDisplayName] = useState(profile?.display_name || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [location, setLocation] = useState(profile?.location || "");
  const [role, setRole] = useState<FreelancerRole>(freelancerRole || "fullstack");

  // ✅ 新增：處理檔案選擇與預覽的狀態
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(profile?.avatar_url || null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // 當使用者在資料夾選好檔案時觸發
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 1. 儲存實體檔案準備上傳
      setSelectedFile(file);
      // 2. 產生本地預覽網址，讓畫面即時更新
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  // 點擊「更換頭像」按鈕時，觸發隱藏的 input
  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      display_name: displayName,
      bio,
      phone,
      location,
      freelancer_role: role,
      avatar_file: selectedFile || undefined, // 將選中的檔案一起傳出去
    });
  };

  const userInitial = displayName?.charAt(0) || profile?.email?.charAt(0) || "U";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Avatar Section */}
      <div className="flex items-start gap-6">
        <Avatar className="w-24 h-24 border border-gray-100 shadow-sm">
          {/* ✅ 改用 previewUrl，這樣選完照片會立刻顯示預覽 */}
          <AvatarImage src={previewUrl || undefined} className="object-cover" />
          <AvatarFallback className="text-2xl bg-primary-100 text-primary-600">
            {userInitial.toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          {/* ✅ 隱藏的檔案上傳元件 */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg, image/png, image/webp"
            className="hidden"
          />
          {/* ✅ 觸發檔案選擇的按鈕 */}
          <Button type="button" variant="outline" size="sm" onClick={handleButtonClick}>
            <Upload size={16} className="mr-2" />
            更換頭像
          </Button>
          <p className="text-xs text-gray-500 mt-2">
            建議尺寸：200x200px<br />
            支援格式：JPG, PNG, WebP
          </p>
        </div>
      </div>

      {/* Display Name */}
      <div className="space-y-2">
        <Label htmlFor="displayName">
          顯示名稱 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="displayName"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="輸入您的顯示名稱"
          required
        />
      </div>

      {/* Professional Role (for freelancers) */}
      {profile?.role === "freelancer" && (
        <div className="space-y-2">
          <Label htmlFor="role">
            專業角色 <span className="text-red-500">*</span>
          </Label>
          <Select value={role} onValueChange={(v) => setRole(v as FreelancerRole)}>
            <SelectTrigger>
              <SelectValue placeholder="選擇角色" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(freelancerRoleLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Location */}
      <div className="space-y-2">
        <Label htmlFor="location">地區</Label>
        <Select value={location} onValueChange={setLocation}>
          <SelectTrigger>
            <SelectValue placeholder="選擇地區" />
          </SelectTrigger>
          <SelectContent>
            {locations.map((loc) => (
              <SelectItem key={loc} value={loc}>
                {loc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Bio */}
      <div className="space-y-2">
        <Label htmlFor="bio">自我介紹</Label>
        <Textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="介紹一下您自己..."
          rows={4}
        />
      </div>

      {/* Contact Info */}
      <div className="space-y-4">
        <h3 className="font-medium text-gray-900">
          聯絡資訊
          <span className="text-sm font-normal text-gray-500 ml-2">
            （僅對成交案主/接案者可見）
          </span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              value={profile?.email || ""}
              disabled
              className="bg-gray-50 text-gray-500"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phone">電話</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912-345-678"
            />
          </div>
        </div>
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