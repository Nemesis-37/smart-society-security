import React from 'react';

export default function Badge({ children, variant = 'neutral', size = 'sm', pulse = false }) {
  const variants = {
    success: 'bg-status-success/15 border-status-success/40 text-status-success',
    allowed: 'bg-status-success/15 border-status-success/40 text-status-success',
    danger: 'bg-crimson-600/15 border-crimson-600/40 text-crimson-400',
    rejected: 'bg-crimson-600/15 border-crimson-600/40 text-crimson-400',
    primary: 'bg-crimson-600/15 border-crimson-600/40 text-crimson-400',
    warning: 'bg-status-warning/15 border-status-warning/40 text-status-warning',
    neutral: 'bg-graphite-elevated border-graphite-border text-slate-secondary',
  };

  const sizes = {
    xs: 'text-[9px] px-2 py-0.5 tracking-wider gap-1',
    sm: 'text-[11px] px-2.5 py-0.5 tracking-wider gap-1.5',
    md: 'text-xs px-3 py-1 tracking-wider gap-2',
  };

  const dotColors = {
    success: 'bg-status-success',
    allowed: 'bg-status-success',
    danger: 'bg-crimson-500',
    rejected: 'bg-crimson-500',
    primary: 'bg-crimson-500',
    warning: 'bg-status-warning',
    neutral: 'bg-slate-secondary',
  };

  return (
    <span className={`inline-flex items-center font-mono font-bold rounded-md border uppercase transition-colors ${variants[variant] || variants.neutral} ${sizes[size]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant] || 'bg-slate-secondary'} ${pulse ? 'animate-pulse' : ''}`} />
      <span>{children}</span>
    </span>
  );
}
