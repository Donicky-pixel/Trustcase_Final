import { useEffect, useState, useRef } from "react";

const stats = [
  { value: 1200, suffix: "+", label: "成功完成專案" },
  { value: 5000, suffix: "+", label: "註冊接案者" },
  { value: 97, suffix: "%", label: "專案成功率" },
  { value: 5, suffix: " 天", label: "平均爭議處理" },
];

function useCountUp(end: number, duration: number = 2000, start: boolean = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;

    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, start]);

  return count;
}

function StatCard({ value, suffix, label, isVisible }: { value: number; suffix: string; label: string; isVisible: boolean }) {
  const count = useCountUp(value, 2000, isVisible);

  return (
    <div className="text-center p-6">
      <p className="text-display text-primary-600 font-bold font-mono mb-2">
        {count.toLocaleString()}{suffix}
      </p>
      <p className="text-body-sm text-gray-600">{label}</p>
    </div>
  );
}

export function StatsSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="section-padding bg-background">
      <div className="container-tight">
        <div className="text-center mb-12">
          <h2 className="text-h2 text-gray-900 mb-4">平台數據</h2>
          <p className="text-body-lg text-gray-600 max-w-2xl mx-auto">
            用數字說話，看見我們的成長
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} isVisible={isVisible} />
          ))}
        </div>
      </div>
    </section>
  );
}
