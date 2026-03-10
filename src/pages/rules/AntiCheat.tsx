import { useEffect } from "react";
import { RulesLayout } from "@/components/rules/RulesLayout";
import { PageHeader } from "@/components/rules/PageHeader";
import { TableOfContents } from "@/components/rules/TableOfContents";
import { InfoBox } from "@/components/rules/InfoBox";
import { WarningBox } from "@/components/rules/WarningBox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const tocItems = [
  { id: "goal", title: "政策目標" },
  { id: "prohibited", title: "禁止行為定義" },
  { id: "detection", title: "偵測機制" },
  { id: "punishment", title: "處罰措施" },
  { id: "appeal", title: "申訴流程" },
  { id: "report", title: "舉報機制" },
  { id: "prevention", title: "預防建議" },
  { id: "faq", title: "常見問題" },
];

export default function AntiCheat() {
  useEffect(() => {
    document.title = "反作弊政策 - TrustCase";
  }, []);

  return (
    <RulesLayout>
      <PageHeader title="反作弊政策" lastUpdated="2026-01-30" />
      
      <InfoBox>
        <p>TrustCase 致力於維護公平的交易環境。我們使用先進的技術與人工審核機制，偵測並處理各種作弊行為。</p>
      </InfoBox>

      <TableOfContents items={tocItems} />

      <section id="goal" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">1. 政策目標</h2>
        <p className="text-muted-foreground leading-relaxed">
          本政策旨在維護平台的公平性與信任度，確保所有用戶都能在誠實、透明的環境中合作。我們嚴禁任何試圖操控排名、偽造評價或欺騙其他用戶的行為。
        </p>
      </section>

      <section id="prohibited" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">2. 禁止行為定義</h2>
        
        <h3 className="text-xl font-semibold text-foreground mb-3">2.1 刷榜行為</h3>
        <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
          <li><strong>自我交易</strong>：使用多個帳號互相發案、接案</li>
          <li><strong>虛假專案</strong>：創建沒有真實需求的案件以刷完成數</li>
          <li><strong>購買評價</strong>：付費請求他人給予好評</li>
        </ul>

        <h3 className="text-xl font-semibold text-foreground mb-3">2.2 灌水行為</h3>
        <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
          <li><strong>虛假評價</strong>：為未實際合作的對象撰寫評價</li>
          <li><strong>互評好評</strong>：與他人約定互相給予正面評價</li>
          <li><strong>惡意差評</strong>：對競爭對手進行不實負評</li>
        </ul>

        <h3 className="text-xl font-semibold text-foreground mb-3">2.3 假帳號行為</h3>
        <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
          <li><strong>多帳號</strong>：同一人擁有多個帳號</li>
          <li><strong>身份冒用</strong>：使用他人身份資料註冊</li>
          <li><strong>虛構資歷</strong>：提供虛假的工作經歷或作品</li>
        </ul>

        <h3 className="text-xl font-semibold text-foreground mb-3">2.4 其他違規行為</h3>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li><strong>繞過平台</strong>：引導客戶/接案者私下交易</li>
          <li><strong>惡意競爭</strong>：詆毀競爭對手或散布不實資訊</li>
          <li><strong>系統漏洞利用</strong>：利用平台漏洞獲取不當利益</li>
        </ul>
      </section>

      <section id="detection" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">3. 偵測機制</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          我們採用多層次的偵測機制來識別可疑行為：
        </p>
        
        <h3 className="text-xl font-semibold text-foreground mb-3">3.1 自動偵測</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          系統會自動監控異常模式，如：短時間內大量交易、可疑的 IP 位址關聯、不尋常的評價模式等。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">3.2 人工審核</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          專業審核團隊定期抽查帳號與交易，並調查用戶舉報的案件。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">3.3 機器學習模型</h3>
        <p className="text-muted-foreground leading-relaxed">
          我們運用機器學習技術分析用戶行為模式，識別潛在的作弊行為。
        </p>
      </section>

      <section id="punishment" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">4. 處罰措施</h2>
        
        <WarningBox title="重要提醒">
          <p>所有處罰均有記錄，累犯將加重處罰。嚴重違規者將被永久禁止使用本平台。</p>
        </WarningBox>

        <div className="overflow-x-auto mt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">違規程度</TableHead>
                <TableHead>處罰措施</TableHead>
                <TableHead>範例</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium text-yellow-600">輕微</TableCell>
                <TableCell>警告 + 扣除信譽分數</TableCell>
                <TableCell className="text-muted-foreground">首次發現引導私下聯繫</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium text-orange-600">中度</TableCell>
                <TableCell>暫停帳號 7-30 天</TableCell>
                <TableCell className="text-muted-foreground">虛假評價、多帳號操作</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium text-red-600">嚴重</TableCell>
                <TableCell>永久停權 + 凍結資金</TableCell>
                <TableCell className="text-muted-foreground">大規模刷榜、身份冒用</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </section>

      <section id="appeal" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">5. 申訴流程</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          如果您認為受到的處罰有誤，可以依照以下流程申訴：
        </p>
        <ol className="list-decimal list-inside text-muted-foreground space-y-2">
          <li>收到處罰通知後 7 天內提交申訴</li>
          <li>提供相關證據說明情況</li>
          <li>審核團隊將於 5 個工作日內回覆</li>
          <li>對結果仍有異議者，可申請二次審核</li>
        </ol>
      </section>

      <section id="report" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">6. 舉報機制</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          如發現可疑行為，歡迎向我們舉報：
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li>在對方個人頁面點擊「舉報」按鈕</li>
          <li>透過客服信箱 report@trustcase.tw 提交</li>
          <li>附上相關證據（截圖、對話紀錄等）</li>
        </ul>
        <p className="text-muted-foreground mt-4 leading-relaxed">
          所有舉報將被保密處理，我們不會透露舉報人身份。
        </p>
      </section>

      <section id="prevention" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">7. 預防建議</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          為避免誤觸規則，請注意以下事項：
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li>僅使用一個帳號進行所有交易</li>
          <li>所有溝通與交易都透過平台進行</li>
          <li>誠實撰寫評價，反映真實合作體驗</li>
          <li>保持作品集與經歷的真實性</li>
          <li>遇到可疑邀約時主動舉報</li>
        </ul>
      </section>

      <section id="faq" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">8. 常見問題</h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-foreground mb-1">Q: 我可以幫朋友介紹案件嗎？</h3>
            <p className="text-muted-foreground text-sm">A: 可以，但案件必須是真實需求，且朋友需獨立完成交易。不可代為操作帳號。</p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">Q: 被誤判為作弊怎麼辦？</h3>
            <p className="text-muted-foreground text-sm">A: 請透過申訴流程提交相關證據，我們會重新審查您的案件。</p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">Q: 舉報後會發生什麼事？</h3>
            <p className="text-muted-foreground text-sm">A: 我們會調查舉報內容，但不會透露舉報人身份。調查結果不一定會通知舉報人。</p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">Q: 停權後資金怎麼處理？</h3>
            <p className="text-muted-foreground text-sm">A: 視違規情節而定。輕微違規的資金通常可於停權結束後提領；嚴重違規可能凍結資金。</p>
          </div>
        </div>
      </section>
    </RulesLayout>
  );
}
