import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="bg-hero-gradient pt-32 pb-16 md:pt-40 md:pb-24">
      <div className="container-tight">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="animate-fade-in-up">
            <h1 className="text-h1 md:text-display text-gray-900 mb-6 text-balance">
              讓每一次外包，都能安心交付
            </h1>
            <p className="text-body-lg text-gray-600 mb-8 max-w-lg">
              TrustCase 是台灣首個以履約保障為核心的軟體外包平台。透過 AI 輔助規格、里程碑託管、客觀數據評價，讓案主與接案者都能放心合作。
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="hero" size="lg" className="p-0" asChild>
                <Link to="/auth/register?role=client" className="w-full h-full flex items-center justify-center px-8">
                  我要發案
                  <ArrowRight className="ml-1 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="hero-secondary" size="lg" className="p-0" asChild>
                <Link to="/auth/register?role=freelancer" className="w-full h-full flex items-center justify-center px-8">
                  我要接案
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Illustration */}
          <div className="relative animate-fade-in hidden lg:block">
            <div className="aspect-square max-w-lg mx-auto bg-gradient-to-br from-primary-100 to-primary-50 rounded-3xl flex items-center justify-center overflow-hidden hover:scale-[1.02] transition-transform duration-300">
              {/* Abstract illustration representing trust & collaboration */}
              <div className="relative w-full h-full p-8">
                {/* Shield icon representing protection */}
                <div className="absolute top-1/4 left-1/4 w-24 h-24 bg-primary-500 rounded-2xl rotate-12 opacity-80 flex items-center justify-center shadow-lg">
                  <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                
                {/* Code icon */}
                <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center">
                  <svg className="w-10 h-10 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                </div>
                
                {/* Handshake icon */}
                <div className="absolute bottom-1/4 left-1/3 w-28 h-28 bg-primary-600 rounded-2xl -rotate-6 shadow-lg flex items-center justify-center">
                  <svg className="w-14 h-14 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                  </svg>
                </div>
                
                {/* Floating dots */}
                <div className="absolute top-1/2 right-1/3 w-4 h-4 bg-primary-400 rounded-full opacity-60" />
                <div className="absolute bottom-1/3 right-1/4 w-3 h-3 bg-primary-300 rounded-full opacity-60" />
                <div className="absolute top-1/4 right-1/2 w-2 h-2 bg-primary-500 rounded-full opacity-60" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
