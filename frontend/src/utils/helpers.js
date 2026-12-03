import { format, parseISO } from 'date-fns';

/**
 * Formats a date string or Date object into a readable string
 * e.g. "MMM dd, yyyy"
 */
export const formatDate = (date, formatPattern = 'MMM dd, yyyy') => {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (isNaN(d.getTime())) {
      const fallback = new Date(date);
      return isNaN(fallback.getTime()) ? '-' : format(fallback, formatPattern);
    }
    return format(d, formatPattern);
  } catch (err) {
    return String(date);
  }
};

/**
 * Format currency amount with symbol
 */
export const formatCurrency = (amount, currency = '$') => {
  if (amount === undefined || amount === null || isNaN(amount)) return `${currency}0.00`;
  return `${currency}${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Extract 2-letter uppercase initials from full name
 */
export const getInitials = (name) => {
  if (!name) return 'DA';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * Returns Tailwind color classes based on common status keywords
 */
export const getStatusColor = (status) => {
  if (!status) return 'bg-slate-100 text-slate-700 border-slate-200';
  const s = String(status).toLowerCase();

  switch (s) {
    case 'active':
    case 'present':
    case 'paid':
    case 'completed':
    case 'approved':
    case 'pass':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';

    case 'inactive':
    case 'absent':
    case 'unpaid':
    case 'failed':
    case 'rejected':
    case 'cancelled':
      return 'bg-rose-50 text-rose-700 border-rose-200';

    case 'late':
    case 'partial':
    case 'pending':
    case 'half_day':
    case 'in_progress':
      return 'bg-amber-50 text-amber-700 border-amber-200';

    case 'excused':
    case 'on_leave':
    case 'draft':
      return 'bg-sky-50 text-sky-700 border-sky-200';

    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

/**
 * Returns badge color for exam grades
 */
export const getGradeColor = (grade) => {
  if (!grade) return 'bg-slate-100 text-slate-700';
  const g = String(grade).toUpperCase();
  if (g.startsWith('A')) return 'bg-emerald-100 text-emerald-800 font-semibold';
  if (g.startsWith('B')) return 'bg-blue-100 text-blue-800 font-semibold';
  if (g.startsWith('C')) return 'bg-amber-100 text-amber-800 font-semibold';
  if (g.startsWith('D')) return 'bg-orange-100 text-orange-800 font-semibold';
  if (g.startsWith('F')) return 'bg-rose-100 text-rose-800 font-semibold';
  return 'bg-indigo-100 text-indigo-800 font-semibold';
};

/**
 * Debounce utility
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
