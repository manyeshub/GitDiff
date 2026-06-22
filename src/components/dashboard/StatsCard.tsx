import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface AnimatedCounterProps {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}

function AnimatedCounter({ end, duration = 1.5, prefix = '', suffix = '' }: AnimatedCounterProps) {
  const [count, setCount] = useState(0);
  const startTime = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = Math.min((timestamp - startTime.current) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [end, duration]);

  return (
    <span>
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
}

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  trend?: string;
  trendUp?: boolean;
  delay?: number;
  prefix?: string;
  suffix?: string;
}

export function StatsCard({ title, value, icon, color, trend, trendUp, delay = 0, prefix = '', suffix = '' }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="relative glass rounded-2xl p-5 overflow-hidden group hover:scale-[1.02] transition-transform duration-200"
      style={{
        boxShadow: `0 0 40px ${color}10`,
        borderColor: color + '20',
      }}
    >
      {/* Gradient blob */}
      <div
        className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-20 group-hover:opacity-30 transition-opacity"
        style={{ backgroundColor: color }}
      />

      {/* Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 shrink-0"
        style={{ backgroundColor: color + '20', border: `1px solid ${color}30` }}
      >
        <span style={{ color }}>{icon}</span>
      </div>

      {/* Value */}
      <div className="mb-1">
        <span className="text-3xl font-bold text-[#e6edf3]">
          <AnimatedCounter end={value} prefix={prefix} suffix={suffix} />
        </span>
      </div>

      {/* Title */}
      <p className="text-sm text-[#7d8590] font-medium mb-2">{title}</p>

      {/* Trend */}
      {trend && (
        <div className="flex items-center gap-1">
          <span className={`text-xs font-medium ${trendUp ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
            {trendUp ? '↑' : '↓'} {trend}
          </span>
          <span className="text-[10px] text-[#484f58]">vs last month</span>
        </div>
      )}
    </motion.div>
  );
}
