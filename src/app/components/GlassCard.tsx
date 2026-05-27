import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className = '', hover = false }: GlassCardProps) {
  return (
    <div
      className={`backdrop-blur-xl bg-white/60 rounded-2xl border border-white/30 shadow-lg transition-all duration-300 ${
        hover ? 'hover:shadow-2xl hover:shadow-pink-500/10 hover:-translate-y-1' : ''
      } ${className}`}
      style={{
        boxShadow: '0 8px 32px rgba(244, 114, 182, 0.15)',
      }}
    >
      {children}
    </div>
  );
}
