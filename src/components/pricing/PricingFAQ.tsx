import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "服務費何時收取？",
    answer: "每個里程碑驗收通過並完成付款時，從交易金額中自動結算。",
  },
  {
    question: "如果案件取消怎麼辦？",
    answer: "已完成並驗收的里程碑照常結算；未開始的里程碑不收費，託管資金全額退還案主。",
  },
  {
    question: "爭議時服務費怎麼算？",
    answer: "若裁決結果為退款給案主，該里程碑不收取服務費。",
  },
  {
    question: "有沒有最低收費？",
    answer: "沒有最低消費，小額專案也歡迎。",
  },
  {
    question: "金流手續費誰付？",
    answer: "金流手續費（約 1.5-2%）已包含在服務費中，不另外收取。",
  },
  {
    question: "有訂閱制或會員費嗎？",
    answer: "沒有。TrustCase 完全免費加入，只在成功交易時收費。",
  },
];

export function PricingFAQ() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container-tight">
        <div className="text-center mb-12">
          <h2 className="text-h2 text-foreground mb-4">常見問題</h2>
          <p className="text-body text-muted-foreground max-w-2xl mx-auto">
            關於收費還有疑問？這裡有詳細解答
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="font-medium text-foreground">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
