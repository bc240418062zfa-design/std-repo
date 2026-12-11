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
    sm: { icon: 'w-8 h-8', textTitle: 'text-[17px]', textSub: 'text-[12px]' },
    md: { icon: 'w-10 h-10', textTitle: 'text-xl', textSub: 'text-[12px]' },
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
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          {/* Compass rose (Celestial Navigation) in a brass ring */}
          <circle cx="32" cy="32" r="29" fill={isWhite ? '#14202A' : '#F4EFE3'} stroke="#A97E2F" strokeWidth="2.5" />
          <g className="hybrid-compass" style={{ transformOrigin: '32px 32px' }}>
            <circle cx="32" cy="32" r="24" stroke="#A97E2F" strokeWidth="1" strokeDasharray="3 5" opacity="0.75" />
            <path d="M32 8 L36 28 L32 32 L28 28 Z" fill="#C49A4A" />
            <path d="M32 56 L28 36 L32 32 L36 36 Z" fill="#4E7A72" />
            <path d="M8 32 L28 28 L32 32 L28 36 Z" fill="#4E7A72" />
            <path d="M56 32 L36 36 L32 32 L36 28 Z" fill="#C49A4A" />
          </g>
          <path d="M22 42V26L32 34L42 26V42" stroke={isWhite ? '#F3EAD2' : '#1E2A30'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="3" fill="#A63D2A" />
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
            MIHORA <span className={isWhite ? 'text-[#C49A4A]' : 'text-[#7D5E22]'}>VU</span>
          </span>
          <span
            className={`font-mono font-semibold uppercase tracking-[0.16em] mt-0.5 whitespace-nowrap ${currentSize.textSub} ${
              isWhite ? 'text-[#E6DCC0]' : 'text-[#46545C]'
            }`}
          >
            Study Library
          </span>
        </div>
      )}
    </div>
  );
};
