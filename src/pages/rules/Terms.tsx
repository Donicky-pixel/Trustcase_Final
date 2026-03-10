import { useEffect } from "react";
import { RulesLayout } from "@/components/rules/RulesLayout";
import { PageHeader } from "@/components/rules/PageHeader";
import { TableOfContents } from "@/components/rules/TableOfContents";
import { InfoBox } from "@/components/rules/InfoBox";

const tocItems = [
  { id: "service", title: "服務說明" },
  { id: "account", title: "帳號與註冊" },
  { id: "behavior", title: "用戶行為規範" },
  { id: "project", title: "案件與交易" },
  { id: "payment", title: "費用與付款" },
  { id: "dispute", title: "爭議處理" },
  { id: "disclaimer", title: "免責聲明" },
  { id: "modification", title: "條款修改" },
  { id: "jurisdiction", title: "準據法與管轄" },
  { id: "contact", title: "聯絡方式" },
];

export default function Terms() {
  useEffect(() => {
    document.title = "使用條款 - TrustCase";
  }, []);

  return (
    <RulesLayout>
      <PageHeader title="使用條款" lastUpdated="2026-01-30" />
      
      <InfoBox>
        <ul className="list-disc list-inside space-y-1">
          <li>平台定位：TrustCase 為媒合與履約保障平台，非專案執行方</li>
          <li>禁止行為：繞過平台私下交易、刷榜灌水、提供虛假資訊</li>
          <li>合約效力：平台提供合約範本，雙方簽署後具法律效力</li>
          <li>責任限制：平台盡力調解但不承擔專案執行責任</li>
        </ul>
      </InfoBox>

      <TableOfContents items={tocItems} />

      <section id="service" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">1. 服務說明</h2>
        
        <h3 className="text-xl font-semibold text-foreground mb-3">1.1 平台定位</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          TrustCase 是一個專業的軟體外包媒合與履約保障平台。我們提供案主與接案者之間的媒合服務，並透過里程碑託管機制確保雙方權益。平台本身不參與專案執行，僅作為中立的第三方服務提供者。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">1.2 服務範圍</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          我們的服務包括但不限於：案件發布與媒合、AI 規格產出工具、里程碑資金託管、合約管理、爭議仲裁等。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">1.3 服務限制</h3>
        <p className="text-muted-foreground leading-relaxed">
          平台不保證媒合成功率，不對專案執行結果負責，不提供法律或財務諮詢服務。
        </p>
      </section>

      <section id="account" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">2. 帳號與註冊</h2>
        
        <h3 className="text-xl font-semibold text-foreground mb-3">2.1 註冊資格</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          您必須年滿 18 歲且具有完全民事行為能力方可註冊使用本平台。企業用戶需提供合法設立證明。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">2.2 帳號安全</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          您有責任保護帳號安全，不得將帳號借予他人使用。如發現帳號異常，請立即通知我們。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">2.3 帳號停權與終止</h3>
        <p className="text-muted-foreground leading-relaxed">
          違反本條款或平台規則者，我們有權暫停或終止您的帳號，並保留追究法律責任的權利。
        </p>
      </section>

      <section id="behavior" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">3. 用戶行為規範</h2>
        
        <h3 className="text-xl font-semibold text-foreground mb-3">3.1 禁止行為</h3>
        <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
          <li>繞過平台進行私下交易</li>
          <li>刷榜、灌水或操控評價</li>
          <li>提供虛假身份或資訊</li>
          <li>惡意競爭或騷擾其他用戶</li>
          <li>發布違法或不當內容</li>
        </ul>

        <h3 className="text-xl font-semibold text-foreground mb-3">3.2 內容規範</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          您發布的所有內容（包括案件描述、作品集、評價等）必須真實、準確且不侵犯他人權益。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">3.3 智慧財產權</h3>
        <p className="text-muted-foreground leading-relaxed">
          除另有約定外，專案交付物的智慧財產權於完成付款後歸屬案主所有。
        </p>
      </section>

      <section id="project" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">4. 案件與交易</h2>
        
        <h3 className="text-xl font-semibold text-foreground mb-3">4.1 案件發布規則</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          案件描述必須清晰、完整，包含預算範圍、時程要求、技術規格等必要資訊。禁止發布違法或不可能完成的案件。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">4.2 投標規則</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          投標內容應誠實反映您的能力與報價。禁止惡意低價競標或不實宣傳。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">4.3 合約效力</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">
          雙方於平台上簽署的合約具有法律效力。平台提供標準合約範本，雙方可協商調整條款。
        </p>

        <h3 className="text-xl font-semibold text-foreground mb-3">4.4 交付與驗收</h3>
        <p className="text-muted-foreground leading-relaxed">
          交付物應符合合約約定的規格與品質。案主應於收到交付物後 7 天內完成驗收，逾期視為自動通過。
        </p>
      </section>

      <section id="payment" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">5. 費用與付款</h2>
        <p className="text-muted-foreground leading-relaxed">
          平台於每個里程碑驗收完成時收取服務費：案主支付 5%、接案者支付 10%。詳細收費說明請參閱費用說明頁面。
        </p>
      </section>

      <section id="dispute" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">6. 爭議處理</h2>
        <p className="text-muted-foreground leading-relaxed">
          如雙方發生爭議，可透過平台爭議處理機制申請仲裁。仲裁員將依據雙方提交的證據做出裁決。詳細流程請參閱託管與退款政策。
        </p>
      </section>

      <section id="disclaimer" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">7. 免責聲明</h2>
        <p className="text-muted-foreground leading-relaxed">
          平台盡力提供穩定可靠的服務，但不對因不可抗力、系統故障或第三方行為造成的損失負責。平台不對專案執行結果提供任何擔保。
        </p>
      </section>

      <section id="modification" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">8. 條款修改</h2>
        <p className="text-muted-foreground leading-relaxed">
          我們保留隨時修改本條款的權利。重大變更將提前通知用戶。繼續使用服務即表示您同意修改後的條款。
        </p>
      </section>

      <section id="jurisdiction" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">9. 準據法與管轄</h2>
        <p className="text-muted-foreground leading-relaxed">
          本條款受中華民國法律管轄，如有訴訟需要，雙方同意以臺灣臺北地方法院為第一審管轄法院。
        </p>
      </section>

      <section id="contact" className="mb-10">
        <h2 className="text-2xl font-semibold text-foreground mb-4">10. 聯絡方式</h2>
        <p className="text-muted-foreground leading-relaxed">
          如有任何疑問，歡迎透過以下方式聯繫我們：
        </p>
        <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
          <li>Email：support@trustcase.tw</li>
          <li>客服時間：週一至週五 09:00-18:00</li>
        </ul>
      </section>
    </RulesLayout>
  );
}
