import { useEffect } from "react";
import { RulesLayout } from "@/components/rules/RulesLayout";
import { PageHeader } from "@/components/rules/PageHeader";
import { TableOfContents } from "@/components/rules/TableOfContents";
import { InfoBox } from "@/components/rules/InfoBox";
import { WarningBox } from "@/components/rules/WarningBox";
import { ArrowRight } from "lucide-react";

const tocItems = [
  { id: "overview", title: "託管機制概述" },
  { id: "escrow-flow", title: "資金託管流程" },
  { id: "release", title: "釋款機制" },
  { id: "refund", title: "退款政策" },
  { id: "dispute", title: "爭議處理流程" },
  { id: "special", title: "特殊情況處理" },
  { id: "fees", title: "服務費處理" },
  { id: "faq", title: "常見問題" },
];

export default function EscrowPolicy() {
  useEffect(() => {
    document.title = "託管與退款政策 - TrustCase";
  }, []);

  return (
    <RulesLayout>
      <PageHeader title="託管與退款政策" lastUpdated="2026-01-30" />
      
      <InfoBox>
        <p>TrustCase 採用里程碑託管機制，確保案主與接案者的權益都受到保障。資金在驗收通過後才會釋放給接案者。</p>
      </InfoBox>

      <TableOfContents items={tocItems} />

      <section id="overview" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">1. 託管機制概述</h2>
        <p className="text-muted-foreground leading-relaxed">
          託管機制是 TrustCase 保障交易安全的核心功能。案主付款後，資金會進入平台託管帳戶，而非直接支付給接案者。只有在案主確認驗收通過後，資金才會釋放給接案者。這樣的機制確保雙方都能安心合作。
        </p>
      </section>

      <section id="escrow-flow" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">2. 資金託管流程</h2>
        
        {/* Flow Diagram */}
        <div className="bg-muted/50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">正常交付流程</h3>
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-medium">案主付款</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <span className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-medium">資金進入託管</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <span className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-medium">接案者交付</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <span className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-medium">案主驗收</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <span className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-medium">釋款給接案者</span>
          </div>
        </div>

        <h3 className="text-xl font-semibold text-foreground mb-3">2.1 案主付款</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          案主在合約確認後，需於 3 個工作日內完成首期里程碑付款。支援信用卡、銀行轉帳、超商付款等方式。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">2.2 託管期間</h3>
        <p className="text-muted-foreground leading-relaxed">
          資金在託管期間由第三方金融機構保管，TrustCase 無法直接動用。託管資金享有銀行存款保障。
        </p>
      </section>

      <section id="release" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">3. 釋款機制</h2>
        
        <h3 className="text-xl font-semibold text-foreground mb-3">3.1 正常釋款</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          案主確認驗收通過後，系統將於 1-3 個工作日內將款項扣除服務費後撥付給接案者。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">3.2 自動驗收</h3>
        <WarningBox title="自動驗收機制">
          <p>接案者提交交付物後，如案主於 7 天內未進行驗收操作，系統將視為自動驗收通過，並啟動釋款流程。</p>
        </WarningBox>

        <h3 className="text-xl font-semibold text-foreground mb-3">3.3 釋款時間</h3>
        <p className="text-muted-foreground leading-relaxed">
          依接案者設定的收款方式不同，實際入帳時間可能需要 1-5 個工作日。
        </p>
      </section>

      <section id="refund" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">4. 退款政策</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          在以下情況下，案主可申請退款：
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li>接案者未開始執行且雙方同意取消</li>
          <li>爭議仲裁結果判定應退款</li>
          <li>接案者帳號被停權且無法繼續執行</li>
        </ul>
        <p className="text-muted-foreground mt-4 leading-relaxed">
          已驗收通過的里程碑不得申請退款。退款將於審核通過後 5-10 個工作日內原路退回。
        </p>
      </section>

      <section id="dispute" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">5. 爭議處理流程</h2>
        
        {/* Dispute Flow Diagram */}
        <div className="bg-muted/50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">爭議處理流程</h3>
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-lg font-medium">發起爭議</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-lg font-medium">雙方提交證據</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-lg font-medium">仲裁員審查</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-lg font-medium">裁決結果</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-lg font-medium">執行</span>
          </div>
        </div>

        <h3 className="text-xl font-semibold text-foreground mb-3">5.1 發起爭議</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          任一方可於交付後 14 天內發起爭議。發起後，該里程碑的資金將暫時凍結，直到爭議解決。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">5.2 證據提交</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          雙方需於 3 天內提交相關證據，包括對話紀錄、交付物、合約內容等。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">5.3 仲裁審查</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          仲裁員將於 7 個工作日內完成審查並做出裁決。複雜案件可能需要更長時間。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">5.4 裁決結果</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          裁決可能包括：全額釋款給接案者、全額退款給案主、或按比例分配。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">5.5 申訴機制</h3>
        <p className="text-muted-foreground leading-relaxed">
          對裁決結果不滿意者，可於收到裁決後 7 天內提出申訴，將由更高級別的仲裁委員會重新審理。
        </p>
      </section>

      <section id="special" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">6. 特殊情況處理</h2>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li><strong>接案者失聯</strong>：超過 7 天未回應，案主可申請直接退款</li>
          <li><strong>案主失聯</strong>：超過 7 天未驗收，視為自動驗收</li>
          <li><strong>帳號停權</strong>：進行中案件將由客服介入處理</li>
          <li><strong>不可抗力</strong>：天災、疫情等情況，雙方可協商處理方式</li>
        </ul>
      </section>

      <section id="fees" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">7. 服務費處理</h2>
        <p className="text-muted-foreground leading-relaxed">
          服務費僅於里程碑驗收通過並釋款時收取。若發生退款，該里程碑不收取服務費。爭議裁決為退款時，平台不收取該里程碑的服務費。
        </p>
      </section>

      <section id="faq" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">8. 常見問題</h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-foreground mb-1">Q: 託管資金安全嗎？</h3>
            <p className="text-muted-foreground text-sm">A: 是的，託管資金由合作金融機構保管，享有存款保障。</p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">Q: 可以部分驗收嗎？</h3>
            <p className="text-muted-foreground text-sm">A: 每個里程碑為獨立單位，無法部分驗收，但可以協商調整里程碑內容。</p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">Q: 退款需要多久？</h3>
            <p className="text-muted-foreground text-sm">A: 退款審核通過後，通常 5-10 個工作日可收到退款。</p>
          </div>
        </div>
      </section>
    </RulesLayout>
  );
}
