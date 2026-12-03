import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const colorThemes = {
  indigo: {
    iconBg: 'from-indigo-600 to-blue-500 text-white',
    ring: 'ring-indigo-500/15',
    borderTop: 'border-t-indigo-500',
    glow: 'bg-indigo-50/70',
  },
  emerald: {
    iconBg: 'from-emerald-600 to-teal-500 text-white',
    ring: 'ring-emerald-500/15',
    borderTop: 'border-t-emerald-500',
    glow: 'bg-emerald-50/70',
  },
  amber: {
    iconBg: 'from-amber-500 to-orange-400 text-white',
    ring: 'ring-amber-500/15',
    borderTop: 'border-t-amber-500',
    glow: 'bg-amber-50/70',
  },
  rose: {
    iconBg: 'from-rose-600 to-pink-500 text-white',
    ring: 'ring-rose-500/15',
    borderTop: 'border-t-rose-500',
    glow: 'bg-rose-50/70',
  },
  cyan: {
    iconBg: 'from-cyan-600 to-sky-500 text-white',
    ring: 'ring-cyan-500/15',
    borderTop: 'border-t-cyan-500',
    glow: 'bg-cyan-50/70',
  },
  violet: {
    iconBg: 'from-violet-600 to-purple-500 text-white',
    ring: 'ring-violet-500/15',
    borderTop: 'border-t-violet-500',
    glow: 'bg-violet-50/70',
  },
};

const StatCard = ({
  title,
  value,
  icon: Icon,
  color = 'indigo',
  trend,
  trendType = 'positive',
  subtitle,
}) => {
  const theme = colorThemes[color] || colorThemes.indigo;

  return (
    <div className={`bg-white rounded-2xl p-6 border border-slate-200/70 border-t-4 ${theme.borderTop} shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group`}>
      {/* Background soft glow decoration */}
      <div className={`absolute -right-6 -bottom-6 w-24 h-24 rounded-full ${theme.glow} group-hover:scale-125 transition-transform duration-500 pointer-events-none`} />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
            {value ?? '0'}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
          )}
        </div>

        {Icon && (
          <div
            className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${theme.iconBg} flex items-center justify-center shadow-md ring-4 ${theme.ring} group-hover:scale-105 transition-transform duration-300`}
          >
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      {trend !== undefined && trend !== null && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-medium relative z-10">
          {trendType === 'positive' ? (
            <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              <TrendingUp className="w-3.5 h-3.5" />
              {trend}
            </span>
          ) : (
            <span className="flex items-center gap-1 text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
              <TrendingDown className="w-3.5 h-3.5" />
              {trend}
            </span>
          )}
          <span className="text-slate-400 ml-1">vs last period</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
