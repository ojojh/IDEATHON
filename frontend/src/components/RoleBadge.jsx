import React from 'react';
import { BadgeCheck, Crown, GraduationCap, ShieldCheck } from 'lucide-react';

/**
 * Verified & Role Badges — strictly ORANGE (zero green!)
 */
export default function RoleBadge({ role, label, compact = false }) {
  const configs = {
    creator: {
      icon: Crown,
      text: label || 'Creator · Super Admin',
      cls: 'bg-accent-500 text-white border border-accent-400 shadow-sm',
    },
    teacher: {
      icon: ShieldCheck,
      text: label || 'Verified Faculty',
      cls: 'bg-accent-500/15 text-accent-700 dark:text-accent-300 border border-accent-500/40',
    },
    cr: {
      icon: BadgeCheck,
      text: label || 'Authorized CR',
      cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40',
    },
    student: {
      icon: GraduationCap,
      text: label || 'PEC Student',
      cls: 'bg-royal-500/10 text-royal-800 dark:text-royal-200 border border-royal-400/30',
    },
    verified: {
      icon: BadgeCheck,
      text: label || 'Verified',
      cls: 'bg-accent-500/15 text-accent-700 dark:text-accent-300 border border-accent-500/40',
    },
  };

  const cfg = configs[role] || configs.verified;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${cfg.cls}`}
    >
      <Icon className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{cfg.text}</span>
    </span>
  );
}
