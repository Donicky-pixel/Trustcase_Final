import { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

interface MessagesLayoutProps {
  children: ReactNode;
}

export function MessagesLayout({ children }: MessagesLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 container-tight py-6">
        {children}
      </main>
      <Footer />
    </div>
  );
}
