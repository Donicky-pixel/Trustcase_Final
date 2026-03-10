import { useState } from "react";
import { FinanceLayout } from "@/components/finance/FinanceLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { CreditCard, Building2, Plus, Pencil, Trash2, Download, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { PaymentMethod } from "@/types/finance";
import { toast } from "sonner";

// Mock data
const mockPaymentMethods: PaymentMethod[] = [
  {
    id: "pm1",
    user_id: "u1",
    type: "credit_card",
    is_default: true,
    nickname: null,
    card_last_four: "1234",
    card_brand: "Visa",
    card_expiry_month: 12,
    card_expiry_year: 27,
    bank_name: null,
    bank_code: null,
    account_name: null,
    account_last_four: null,
    is_verified: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "pm2",
    user_id: "u1",
    type: "credit_card",
    is_default: false,
    nickname: null,
    card_last_four: "5678",
    card_brand: "Mastercard",
    card_expiry_month: 6,
    card_expiry_year: 28,
    bank_name: null,
    bank_code: null,
    account_name: null,
    account_last_four: null,
    is_verified: true,
    created_at: "2026-01-05T00:00:00Z",
    updated_at: "2026-01-05T00:00:00Z",
  },
];

const mockBankAccounts: PaymentMethod[] = [
  {
    id: "ba1",
    user_id: "u1",
    type: "bank_transfer",
    is_default: true,
    nickname: null,
    card_last_four: null,
    card_brand: null,
    card_expiry_month: null,
    card_expiry_year: null,
    bank_name: "台北富邦銀行",
    bank_code: "012",
    account_name: "王小明",
    account_last_four: "7890",
    is_verified: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

export default function FinanceAccounts() {
  const { profile } = useAuth(true);
  const isClient = profile?.role === "client";
  
  const [addPaymentOpen, setAddPaymentOpen] = useState(false);
  const [invoiceType, setInvoiceType] = useState("two_copy");
  const [companyName, setCompanyName] = useState("TechCorp 有限公司");
  const [taxId, setTaxId] = useState("12345678");
  const [invoiceAddress, setInvoiceAddress] = useState("台北市信義區信義路五段7號");
  
  // Freelancer settings
  const [autoWithdraw, setAutoWithdraw] = useState(false);
  const [withdrawThreshold, setWithdrawThreshold] = useState("5000");
  const [withdrawFrequency, setWithdrawFrequency] = useState("weekly");
  const [identityType, setIdentityType] = useState("individual");

  const handleSaveInvoice = () => {
    toast.success("發票設定已儲存");
  };

  const handleSaveWithdrawal = () => {
    toast.success("提領設定已儲存");
  };

  return (
    <FinanceLayout title="帳戶設定">
      <div className="space-y-6">
        {isClient ? (
          <>
            {/* Payment Methods (Client) */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">付款方式</CardTitle>
                  <Button size="sm" onClick={() => setAddPaymentOpen(true)}>
                    <Plus className="w-4 h-4 mr-1" />
                    新增付款方式
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockPaymentMethods.map((pm) => (
                  <div
                    key={pm.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">💳 信用卡</span>
                          {pm.is_default && (
                            <Badge variant="secondary" className="text-xs">
                              預設
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          **** **** **** {pm.card_last_four}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          到期日：{pm.card_expiry_month}/{pm.card_expiry_year}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!pm.is_default && (
                        <Button variant="ghost" size="sm">
                          設為預設
                        </Button>
                      )}
                      <Button variant="ghost" size="icon">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Invoice Settings (Client) */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">發票設定</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label>發票類型</Label>
                  <RadioGroup
                    value={invoiceType}
                    onValueChange={setInvoiceType}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="two_copy" id="two_copy" />
                      <Label htmlFor="two_copy">二聯式</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="three_copy" id="three_copy" />
                      <Label htmlFor="three_copy">三聯式</Label>
                    </div>
                  </RadioGroup>
                </div>

                {invoiceType === "three_copy" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="companyName">公司名稱</Label>
                      <Input
                        id="companyName"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="taxId">統一編號</Label>
                      <Input
                        id="taxId"
                        value={taxId}
                        onChange={(e) => setTaxId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invoiceAddress">發票地址</Label>
                      <Input
                        id="invoiceAddress"
                        value={invoiceAddress}
                        onChange={(e) => setInvoiceAddress(e.target.value)}
                      />
                    </div>
                  </>
                )}

                <div className="flex justify-end">
                  <Button onClick={handleSaveInvoice}>儲存變更</Button>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            {/* Bank Accounts (Freelancer) */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">收款帳戶</CardTitle>
                  <Button size="sm" onClick={() => setAddPaymentOpen(true)}>
                    <Plus className="w-4 h-4 mr-1" />
                    新增收款帳戶
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockBankAccounts.map((ba) => (
                  <div
                    key={ba.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">🏦 銀行帳戶</span>
                          {ba.is_default && (
                            <Badge variant="secondary" className="text-xs">
                              預設
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {ba.bank_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          戶名：{ba.account_name}　帳號：**** **** **** {ba.account_last_four}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-sm text-amber-700 dark:text-amber-300">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>提醒：收款帳戶需與 KYC 驗證姓名一致</span>
                </div>
              </CardContent>
            </Card>

            {/* Withdrawal Settings (Freelancer) */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">提領設定</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>自動提領</Label>
                    <p className="text-sm text-muted-foreground">
                      達到門檻時自動提領至銀行帳戶
                    </p>
                  </div>
                  <Switch
                    checked={autoWithdraw}
                    onCheckedChange={setAutoWithdraw}
                  />
                </div>

                {autoWithdraw && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="threshold">提領門檻</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">NT$</span>
                        <Input
                          id="threshold"
                          type="number"
                          value={withdrawThreshold}
                          onChange={(e) => setWithdrawThreshold(e.target.value)}
                          className="w-32"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>提領週期</Label>
                      <Select value={withdrawFrequency} onValueChange={setWithdrawFrequency}>
                        <SelectTrigger className="w-48">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">每日</SelectItem>
                          <SelectItem value="weekly">每週</SelectItem>
                          <SelectItem value="biweekly">每兩週</SelectItem>
                          <SelectItem value="monthly">每月</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                <Separator />

                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>提領手續費：每筆 NT$ 15</p>
                  <p>處理時間：1-3 個工作天</p>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleSaveWithdrawal}>儲存變更</Button>
                </div>
              </CardContent>
            </Card>

            {/* Tax Settings (Freelancer) */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">稅務設定</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label>身份類型</Label>
                  <RadioGroup
                    value={identityType}
                    onValueChange={setIdentityType}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="individual" id="individual" />
                      <Label htmlFor="individual">個人</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="company" id="company" />
                      <Label htmlFor="company">公司行號</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="text-sm text-muted-foreground">
                  是否需要預扣稅：依當地法規自動處理
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-sm font-medium">年度收入統計：</p>
                  <p className="text-sm text-muted-foreground">
                    2026 年累計收入：<span className="text-foreground font-medium">NT$ 63,750</span>
                  </p>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    下載年度收入證明
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Add Payment Method Modal */}
      <Dialog open={addPaymentOpen} onOpenChange={setAddPaymentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isClient ? "新增付款方式" : "新增收款帳戶"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              {isClient
                ? "此功能需整合第三方金流服務（如藍新金流），目前為展示模式。"
                : "請填寫您的銀行帳戶資訊，系統將進行驗證。"}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddPaymentOpen(false)}>
              取消
            </Button>
            <Button onClick={() => setAddPaymentOpen(false)}>確認</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </FinanceLayout>
  );
}
