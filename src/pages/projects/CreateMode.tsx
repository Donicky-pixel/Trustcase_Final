import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, ArrowLeft } from "lucide-react";

export default function CreateMode() {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          選擇發布方式
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          你可以選擇使用 AI 快速生成，或使用一般手動流程。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 手動 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              不用 AI 發布
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              進入原本的 7 步驟建立流程，自行填寫所有資訊。
            </p>

            <Button
              className="w-full"
              onClick={() => navigate("/projects/create/manual")}
            >
              開始手動建立
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>

        {/* AI */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary-600" />
              用 AI 發布
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              回答幾個問題，AI 會幫你生成案件描述、技能建議與預算區間。
            </p>

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => navigate("/projects/create/ai")}
            >
              進入 AI 發布
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Button variant="outline" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回儀表板
        </Button>
      </div>
    </div>
  );
}
