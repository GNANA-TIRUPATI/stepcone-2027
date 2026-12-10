import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

interface NoticeBannerProps {
  variant?: 'error' | 'success' | 'info';
  children: React.ReactNode;
}

export function NoticeBanner({ variant = 'info', children }: NoticeBannerProps) {
  const Icon = variant === 'error' ? AlertCircle : variant === 'success' ? CheckCircle2 : Info;
  const styles: Record<string, React.CSSProperties> = {
    error: {
      background: 'rgba(220, 38, 38, 0.14)',
      border: '1px solid rgba(248, 113, 113, 0.45)',
      color: 'var(--t-ink)',
    },
    success: {
      background: 'rgba(22, 163, 74, 0.15)',
      border: '1px solid rgba(111, 220, 122, 0.45)',
      color: 'var(--t-ink)',
    },
    info: {
      background: 'var(--t-olive-soft)',
      border: '1px solid var(--t-olive-line)',
      color: 'var(--t-ink)',
    },
  };

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
        padding: '12px 14px',
        borderRadius: '12px',
        fontSize: '0.92rem',
        lineHeight: 1.5,
        ...styles[variant],
      }}
    >
      <Icon size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
      <div>{children}</div>
    </div>
  );
}
