import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
<<<<<<< HEAD
import apiClient from "@/lib/api-client";
=======
>>>>>>> origin/trustcase_dev_v2
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Upload, Loader2 } from "lucide-react";
import type { ExtendedProfile, FreelancerRole } from "@/types/profile";

<<<<<<< HEAD
=======
const BACKEND_URL = "/api/v1";
>>>>>>> origin/trustcase_dev_v2

interface RoleOption {
  id: number;
  name: string;
}

interface BasicInfoTabProps {
  profile: ExtendedProfile | null;
  freelancerRole: FreelancerRole | null;
  isFreelancer: boolean;
  onSave: (data: Partial<ExtendedProfile> & { freelancer_role?: FreelancerRole }) => void;
  isSaving: boolean;
}

const locations = [
  "台北市", "新北市", "桃園市", "台中市", "台南市", "高雄市",
  "基隆市", "新竹市", "新竹縣", "苗栗縣", "彰化縣", "南投縣",
  "雲林縣", "嘉義市", "嘉義縣", "屏東縣", "宜蘭縣", "花蓮縣",
  "台東縣", "澎湖縣", "金門縣", "連江縣", "海外"
];

export function BasicInfoTab({ profile, freelancerRole, isFreelancer, onSave, isSaving }: BasicInfoTabProps) {
  const [displayName, setDisplayName] = useState(profile?.display_name || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [location, setLocation] = useState(profile?.location || "");
  const [role, setRole] = useState<string>(freelancerRole || "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || "");
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── 從 API 抓專業角色選項 ─────────────────────
  const [roleOptions, setRoleOptions] = useState<RoleOption[]>([]);

  useEffect(() => {
    const fetchRoleOptions = async () => {
      try {
<<<<<<< HEAD
        const data = await apiClient<RoleOption[]>("/skills?category=professional_role");
        setRoleOptions(data.map((s) => ({ id: s.id, name: s.name.trim() })));
=======
        const res = await fetch(`${BACKEND_URL}/skills?category=professional_role`);
        if (res.ok) {
          const data: RoleOption[] = await res.json();
          setRoleOptions(data.map((s) => ({ id: s.id, name: s.name.trim() })));
        }
>>>>>>> origin/trustcase_dev_v2
      } catch (err) {
        console.error("抓取專業角色失敗:", err);
      }
    };
    fetchRoleOptions();
  }, []);

  useEffect(() => {
    if (freelancerRole) setRole(freelancerRole);
  }, [freelancerRole]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || "");
      setBio(profile.bio || "");
      setPhone(profile.phone || "");
      setLocation(profile.location || "");
      setAvatarUrl(profile.avatar_url || "");
    }
  }, [profile]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.id) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("檔案大小不能超過 5MB");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

<<<<<<< HEAD
      const token = await window.Clerk?.session?.getToken();
      const res = await fetch(`${BACKEND_URL}/upload/avatar`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
=======
      const res = await fetch(`${BACKEND_URL}/upload/avatar/${profile.id}`, {
        method: "POST",
>>>>>>> origin/trustcase_dev_v2
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "上傳失敗");
      }

      const data = await res.json();
      setAvatarUrl(data.avatar_url);
      // 通知 useAuth 重新整理 profile，讓側邊欄大頭貼立即同步
      window.dispatchEvent(new Event("profile-updated"));
    } catch (err: any) {
      alert(err.message || "上傳失敗，請稍後再試");
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ✅ 新增：處理檔案選擇與預覽的狀態
  // const fileInputRef = useRef<HTMLInputElement>(null);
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
      freelancer_role: role as FreelancerRole,
    });
  };

  const userInitial = displayName?.charAt(0) || profile?.email?.charAt(0) || "U";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Avatar Section */}
      <div className="flex items-start gap-6">
        <div className="relative">
          <Avatar className="w-24 h-24">
            <AvatarImage src={avatarUrl || undefined} />
            <AvatarFallback className="text-2xl bg-primary-100 text-primary-600">
              {userInitial.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {isUploadingAvatar && (
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            </div>
          )}
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleAvatarChange}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploadingAvatar}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploadingAvatar ? (
              <><Loader2 size={16} className="mr-2 animate-spin" />上傳中...</>
            ) : (
              <><Upload size={16} className="mr-2" />更換頭像</>
            )}
          </Button>
          <p className="text-xs text-gray-500 mt-2">
            建議尺寸：200x200px<br />
            支援格式：JPG, PNG, WebP（最大 5MB）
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

      {/* Professional Role — 從資料庫抓 */}
      {isFreelancer && (
        <div className="space-y-2">
          <Label htmlFor="role">
            專業角色 <span className="text-red-500">*</span>
          </Label>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger>
              <SelectValue placeholder="選擇角色" />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map((opt) => (
                <SelectItem key={opt.id} value={opt.name}>
                  {opt.name}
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
            <Input value={profile?.email || ""} disabled className="bg-gray-50" />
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