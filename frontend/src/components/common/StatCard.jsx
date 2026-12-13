import React from 'react';
import { useCountUp } from '../../hooks/useCountUp';

export default function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend,
  color = 'primary',
  animateNumber = true
}) {
  const isNumeric = typeof value === 'number';
  const animatedNumber = useCountUp(isNumeric ? value : 0);
  const displayValue = isNumeric && animateNumber ? animatedNumber : value;

  const colorStyles = {
    primary: {
      iconBg: 'bg-crimson-600/10 text-crimson-500 border-crimson-600/20',
      badge: 'text-crimson-400 bg-crimson-600/10 border-crimson-600/30',
      hoverGlow: 'hover:border-crimson-600/40 hover:shadow-glow-crimson',
    },
    success: {
      iconBg: 'bg-status-success/10 text-status-success border-status-success/20',
      badge: 'text-status-success bg-status-success/10 border-status-success/30',
      hoverGlow: 'hover:border-status-success/40 hover:shadow-glow-success',
    },
    warning: {
      iconBg: 'bg-status-warning/10 text-status-warning border-status-warning/20',
      badge: 'text-status-warning bg-status-warning/10 border-status-warning/30',
      hoverGlow: 'hover:border-status-warning/40 hover:shadow-glow-warning',
    },
    neutral: {
      iconBg: 'bg-graphite-elevated text-slate-secondary border-graphite-border',
      badge: 'text-slate-secondary bg-graphite-elevated border-graphite-border',
      hoverGlow: 'hover:border-graphite-borderLight',
    },
  }[color] || {
    iconBg: 'bg-crimson-600/10 text-crimson-500 border-crimson-600/20',
    badge: 'text-crimson-400 bg-crimson-600/10 border-crimson-600/30',
    hoverGlow: 'hover:border-crimson-600/40 hover:shadow-glow-crimson',
  };

  return (
    <div className={`p-5 rounded-2xl surface-card flex flex-col justify-between group transition-all duration-300 ${colorStyles.hoverGlow}`}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-secondary font-mono">
          {title}
        </span>
        {Icon && (
          <div className={`p-2 rounded-xl border ${colorStyles.iconBg} transition-transform duration-300 group-hover:scale-110`}>
            <Icon size={18} />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-fluid-stat font-extrabold tracking-tight text-slate-primary font-mono">
          {displayValue}
        </span>
        {trend && (
          <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0 ${colorStyles.badge}`}>
            {trend}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-xs text-slate-secondary font-medium">
          {subtitle}
        </p>
      )}
    </div>
  );
}
