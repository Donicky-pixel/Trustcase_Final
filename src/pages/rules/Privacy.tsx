import { useEffect } from "react";
import { RulesLayout } from "@/components/rules/RulesLayout";
import { PageHeader } from "@/components/rules/PageHeader";
import { TableOfContents } from "@/components/rules/TableOfContents";
import { InfoBox } from "@/components/rules/InfoBox";

const tocItems = [
  { id: "collection", title: "資料蒐集" },
  { id: "usage", title: "資料使用" },
  { id: "sharing", title: "資料分享" },
  { id: "protection", title: "資料保護" },
  { id: "rights", title: "您的權利" },
  { id: "cookies", title: "Cookie 政策" },
  { id: "retention", title: "資料保留" },
  { id: "transfer", title: "跨境傳輸" },
  { id: "updates", title: "政策更新" },
  { id: "contact", title: "聯絡我們" },
];

export default function Privacy() {
  useEffect(() => {
    document.title = "隱私權政策 - TrustCase";
  }, []);

  return (
    <RulesLayout>
      <PageHeader title="隱私權政策" lastUpdated="2026-01-30" />
      
      <InfoBox title="您的隱私很重要">
        <p>我們致力於保護您的個人資料。本政策說明我們如何蒐集、使用和保護您的資訊。</p>
      </InfoBox>

      <TableOfContents items={tocItems} />

      <section id="collection" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">1. 資料蒐集</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          我們蒐集以下類型的資料以提供服務：
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li><strong>註冊資料</strong>：姓名、Email、手機號碼</li>
          <li><strong>身份驗證資料</strong>：依 KYC 規範蒐集的身份證明文件</li>
          <li><strong>交易資料</strong>：案件紀錄、付款資訊、發票資料</li>
          <li><strong>使用行為資料</strong>：瀏覽紀錄、操作行為、裝置資訊</li>
          <li><strong>Cookie 資料</strong>：網站偏好設定、登入狀態</li>
        </ul>
      </section>

      <section id="usage" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">2. 資料使用</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          我們使用您的資料用於以下目的：
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li>提供與維護平台服務</li>
          <li>身份驗證與安全防護</li>
          <li>處理付款與金流</li>
          <li>改善服務品質與用戶體驗</li>
          <li>發送服務通知與行銷資訊（可隨時取消訂閱）</li>
        </ul>
      </section>

      <section id="sharing" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">3. 資料分享</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          我們不會出售您的個人資料。在以下情況下，我們可能分享您的資料：
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li>經您同意的情況下</li>
          <li>與服務提供商（如金流、雲端服務）合作時</li>
          <li>法律要求或政府機關依法調閱時</li>
          <li>保護平台、用戶或公眾的權益與安全時</li>
        </ul>
      </section>

      <section id="protection" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">4. 資料保護</h2>
        <p className="text-muted-foreground leading-relaxed">
          我們採用業界標準的安全措施保護您的資料，包括：SSL 加密傳輸、定期安全審計、存取權限控管、資料備份機制等。我們定期審查安全措施，以確保您的資料安全。
        </p>
      </section>

      <section id="rights" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">5. 您的權利</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          根據個人資料保護法，您享有以下權利：
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li><strong>查閱權</strong>：查閱您的個人資料</li>
          <li><strong>更正權</strong>：更正不正確或不完整的資料</li>
          <li><strong>刪除權</strong>：要求刪除您的個人資料</li>
          <li><strong>可攜權</strong>：取得您的資料副本</li>
          <li><strong>撤回同意</strong>：撤回先前給予的同意</li>
        </ul>
        <p className="text-muted-foreground mt-4 leading-relaxed">
          如欲行使上述權利，請聯繫我們的客服團隊。
        </p>
      </section>

      <section id="cookies" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">6. Cookie 政策</h2>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          我們使用 Cookie 和類似技術來：
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-2">
          <li>維持您的登入狀態</li>
          <li>記住您的偏好設定</li>
          <li>分析網站使用情況</li>
          <li>提供個人化內容</li>
        </ul>
        <p className="text-muted-foreground mt-4 leading-relaxed">
          您可以透過瀏覽器設定管理 Cookie，但這可能影響網站的部分功能。
        </p>
      </section>

      <section id="retention" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">7. 資料保留</h2>
        <p className="text-muted-foreground leading-relaxed">
          我們會在提供服務所需的期間內保留您的資料。帳號刪除後，我們會在合理期間內刪除您的個人資料，但法律要求保留的資料除外（如交易紀錄需保留 7 年）。
        </p>
      </section>

      <section id="transfer" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">8. 跨境傳輸</h2>
        <p className="text-muted-foreground leading-relaxed">
          為提供服務，您的資料可能傳輸至其他國家或地區。我們確保接收方具有適當的資料保護措施，並符合相關法規要求。
        </p>
      </section>

      <section id="updates" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">9. 政策更新</h2>
        <p className="text-muted-foreground leading-relaxed">
          我們可能不時更新本隱私權政策。重大變更時，我們會透過 Email 或網站公告通知您。建議您定期查閱本政策以了解最新內容。
        </p>
      </section>

      <section id="contact" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">10. 聯絡我們</h2>
        <p className="text-muted-foreground leading-relaxed">
          如對本隱私權政策有任何疑問，或欲行使您的資料權利，請聯繫我們：
        </p>
        <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
          <li>Email：privacy@trustcase.tw</li>
          <li>地址：台北市信義區 [地址]</li>
        </ul>
      </section>
    </RulesLayout>
  );
}
