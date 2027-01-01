import React, { useState } from 'react';
import {
  Activity,
  Aperture,
  Compass,
  FileText,
  Gauge,
  Layers,
  Lock,
  Play,
  Shield,
  Sliders,
  Terminal,
  Zap,
  Box,
} from 'lucide-react';
import { IconThemeKey } from '../types';

interface AppIconProps {
  name: string;
  iconUrl?: string;
  iconTheme: IconThemeKey;
  iconGlyph: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const THEME_STYLES: Record<IconThemeKey, string> = {
  emerald: 'from-emerald-600 to-teal-800 text-white',
  amber: 'from-amber-500 to-orange-700 text-white',
  cobalt: 'from-blue-600 to-indigo-800 text-white',
  crimson: 'from-rose-600 to-red-800 text-white',
  slate: 'from-slate-700 to-slate-900 text-slate-100',
  teal: 'from-teal-600 to-cyan-800 text-white',
  indigo: 'from-indigo-600 to-slate-900 text-white',
  bronze: 'from-stone-600 to-neutral-800 text-stone-100',
};

const SIZE_MAP = {
  sm: { box: 'w-10 h-10 rounded-xl', icon: 18 },
  md: { box: 'w-14 h-14 rounded-2xl', icon: 24 },
  lg: { box: 'w-20 h-20 rounded-2xl', icon: 34 },
  xl: { box: 'w-24 h-24 rounded-3xl', icon: 40 },
};

function renderGlyph(glyph: string, iconSize: number) {
  const props = { size: iconSize, strokeWidth: 1.75 };
  switch (glyph) {
    case 'gauge':
      return <Gauge {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'sliders':
      return <Sliders {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'play':
      return <Play {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'terminal':
      return <Terminal {...props} />;
    case 'aperture':
      return <Aperture {...props} />;
    case 'zap':
      return <Zap {...props} />;
    case 'file':
      return <FileText {...props} />;
    case 'activity':
      return <Activity {...props} />;
    default:
      return <Box {...props} />;
  }
}

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  iconUrl,
  iconTheme,
  iconGlyph,
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const dimensions = SIZE_MAP[size];
  const gradientClass = THEME_STYLES[iconTheme] || THEME_STYLES.slate;

  if (iconUrl && !imgError) {
    return (
      <div
        className={`${dimensions.box} overflow-hidden shrink-0 bg-slate-200 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 ${className}`}
      >
        <img
          src={iconUrl}
          alt={`${name} icon`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dimensions.box} shrink-0 bg-gradient-to-br ${gradientClass} flex items-center justify-center border border-black/10 dark:border-white/10 shadow-xs ${className}`}
      aria-hidden="true"
    >
      {renderGlyph(iconGlyph, dimensions.icon)}
    </div>
  );
};
