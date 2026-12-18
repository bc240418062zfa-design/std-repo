import React from 'react';
import { motion } from 'motion/react';

interface MihoraLogoProps {
  variant?: 'dark' | 'white';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export const MihoraLogo: React.FC<MihoraLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showText = true,
  className = ''
}) => {
  const sizeMap = {
    sm: { icon: 'w-8 h-8', textTitle: 'text-[17px]', textSub: 'text-xs' },
    md: { icon: 'w-10 h-10', textTitle: 'text-xl', textSub: 'text-xs' },
    lg: { icon: 'w-14 h-14', textTitle: 'text-2xl', textSub: 'text-xs' }
  };

  const currentSize = sizeMap[size];
  const isWhite = variant === 'white';

  return (
    <div className={`group/logo inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Sleek Modern Architectural Monogram with micro-spring hover */}
      <motion.div
        whileHover={{ rotate: -4, scale: 1.07 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        className={`relative shrink-0 ${currentSize.icon}`}
      >
        <svg viewBox="0 0 1024 1024" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id={`m-tile-${variant}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#0E4DB5" />
              <stop offset="0.45" stopColor="#0A357F" />
              <stop offset="1" stopColor="#04163D" />
            </linearGradient>
            <linearGradient id={`m-mark-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#B9D9FF" />
            </linearGradient>
          </defs>
          {/* MIHORA Tech master logo: navy tile, folded M, glass facet, orbit */}
          <rect x="32" y="32" width="960" height="960" rx="224" fill={`url(#m-tile-${variant})`} />
          <ellipse cx="512" cy="512" rx="448" ry="178" fill="none" stroke="#3FB6F7" strokeWidth="26" opacity="0.8" transform="rotate(-16 512 512)" />
          <path fill={`url(#m-mark-${variant})`} d="M260 716 L260 308 L368 308 L512 468 L656 308 L764 308 L764 716 L656 716 L656 472 L512 612 L368 472 L368 716 Z" />
          <path fill="#3FB6F7" opacity="0.25" d="M368 308 L512 468 L512 612 L368 472 Z" />
          <circle cx="512" cy="512" r="34" fill="#0A5FE0" />
          <circle cx="512" cy="512" r="15" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {showText && (
        <div className="flex flex-col justify-center text-left leading-none">
          <span
            className={`font-extrabold tracking-tight whitespace-nowrap ${currentSize.textTitle} ${
              isWhite ? 'text-white' : 'text-slate-950'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            MIHORA <span className={isWhite ? 'text-sky-300' : 'text-blue-700'}>VU</span>
          </span>
          <span
            className={`font-mono font-semibold uppercase tracking-[0.16em] mt-0.5 whitespace-nowrap max-[379px]:hidden ${currentSize.textSub} ${
              isWhite ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Study Library
          </span>
        </div>
      )}
    </div>
  );
};
