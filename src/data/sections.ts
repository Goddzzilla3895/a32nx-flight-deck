export interface SectionMeta {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  badgeClass: string;
  borderClass: string;
  bgTint: string;
}

export const SECTIONS: Record<string, SectionMeta> = {
  'ovhd-aft': {
    id: 'ovhd-aft',
    label: 'Aft Overhead',
    shortLabel: 'Aft Ovhd',
    color: '#a78bfa',
    badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
    borderClass: 'border-violet-400',
    bgTint: 'rgba(167, 139, 250, 0.22)',
  },
  ovhd: {
    id: 'ovhd',
    label: 'Overhead',
    shortLabel: 'Overhead',
    color: '#38bdf8',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    borderClass: 'border-sky-400',
    bgTint: 'rgba(56, 189, 248, 0.22)',
  },
  glareshield: {
    id: 'glareshield',
    label: 'Glareshield',
    shortLabel: 'Glare',
    color: '#fbbf24',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    borderClass: 'border-amber-400',
    bgTint: 'rgba(251, 191, 36, 0.22)',
  },
  front: {
    id: 'front',
    label: 'Main Panel',
    shortLabel: 'Main',
    color: '#34d399',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    borderClass: 'border-emerald-400',
    bgTint: 'rgba(52, 211, 153, 0.22)',
  },
  pedestal: {
    id: 'pedestal',
    label: 'Pedestal',
    shortLabel: 'Pedestal',
    color: '#fb7185',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    borderClass: 'border-rose-400',
    bgTint: 'rgba(251, 113, 133, 0.22)',
  },
};

export const SECTION_ORDER = ['ovhd-aft', 'ovhd', 'glareshield', 'front', 'pedestal'] as const;
