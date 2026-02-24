import { Link } from "react-router-dom";

const footerLinks = {
  platform: {
    title: "平台",
    links: [
      { label: "探索案件", href: "/projects/browse" },
      { label: "人才列表", href: "/talents" },
      { label: "組隊大廳", href: "/lobby/browse" },
      { label: "排行榜", href: "/leaderboard" },
    ],
  },
  support: {
    title: "支援",
    links: [
      { label: "幫助中心", href: "/community/knowledge" },
      { label: "聯絡我們", href: "/community/social" },
      { label: "常見問題", href: "/pricing#faq" },
    ],
  },
  legal: {
    title: "法律",
    links: [
      { label: "使用條款", href: "/rules/terms" },
      { label: "隱私權政策", href: "/rules/privacy" },
      { label: "託管政策", href: "/rules/escrow-policy" },
    ],
  },
};

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container-tight section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">T</span>
              </div>
              <span className="font-bold text-xl text-white">TrustCase</span>
            </Link>
            <p className="text-body-sm text-gray-400 max-w-xs">
              讓外包更安心 — 台灣首個以履約保障為核心的軟體外包平台
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([key, section]) => (
            <div key={key}>
              <h4 className="font-semibold text-white mb-4">{section.title}</h4>
              <ul className="space-y-3">
                {section.links.map((link, index) => (
                  <li key={`${link.href}-${index}`}>
                    <Link
                      to={link.href}
                      className="text-body-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <p className="text-caption text-gray-500 text-center">
            © 2026 TrustCase. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
