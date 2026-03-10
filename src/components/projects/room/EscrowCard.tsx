import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DollarSign, Lock, CheckCircle } from "lucide-react";

interface EscrowCardProps {
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
}

export function EscrowCard({ totalAmount, paidAmount, pendingAmount }: EscrowCardProps) {
  const paidPercent = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary-600" />
          託管帳戶
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-1">已託管</p>
            <p className="font-semibold text-gray-900">
              NT$ {totalAmount.toLocaleString()}
            </p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <p className="text-xs text-green-600 mb-1">已放款</p>
            <p className="font-semibold text-green-700">
              NT$ {paidAmount.toLocaleString()}
            </p>
          </div>
          <div className="text-center p-3 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-600 mb-1">待放款</p>
            <p className="font-semibold text-amber-700">
              NT$ {pendingAmount.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-500">放款進度</span>
            <span className="font-medium text-primary-600">{paidPercent}%</span>
          </div>
          <Progress value={paidPercent} className="h-3" />
        </div>
      </CardContent>
    </Card>
  );
}
