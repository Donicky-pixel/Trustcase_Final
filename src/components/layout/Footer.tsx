import { Link } from 'react-router-dom';
import { Shield, Github, Linkedin, Twitter } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    platform: [
      { label: '如何運作', href: '#' },
      { label: '定價方案', href: '#' },
      { label: '安全保障', href: '#' },
      { label: '常見問題', href: '#' },
    ],
    resources: [
      { label: '幫助中心', href: '#' },
      { label: '開發者文件', href: '#' },
      { label: '部落格', href: '#' },
      { label: '成功案例', href: '#' },
    ],
    company: [
      { label: '關於我們', href: '#' },
      { label: '聯絡我們', href: '#' },
      { label: '隱私權政策', href: '#' },
      { label: '服務條款', href: '#' },
    ],
  };

  return (
    <footer className="bg-secondary/30 border-t border-border">
      <div className="container-main py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
                <Shield className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold">TrustCase</span>
            </Link>
            <p className="text-sm text-muted-foreground mb-4">
              專為軟體開發打造的安全交付平台。
              透過里程碑託管機制，保障雙方權益。
            </p>
            <div className="flex gap-3">
              <a 
                href="#" 
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a 
                href="#" 
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a 
                href="#" 
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-semibold mb-4">平台</h4>
            <ul className="space-y-2.5">
              {footerLinks.platform.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h4 className="font-semibold mb-4">資源</h4>
            <ul className="space-y-2.5">
              {footerLinks.resources.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-semibold mb-4">公司</h4>
            <ul className="space-y-2.5">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} TrustCase. 保留所有權利。
          </p>
          <p className="text-sm text-muted-foreground">
            🇹🇼 台灣製造，服務全球
          </p>
        </div>
      </div>
    </footer>
  );
}
