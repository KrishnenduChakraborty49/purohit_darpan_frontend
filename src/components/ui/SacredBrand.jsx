import React from 'react';

/**
 * Custom vector Sacred Diya logo mark — replaces raw OS emojis
 * for crisp, high-craft rendering across all platforms.
 */
export function DiyaLogo({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Outer warm flame */}
      <path
        d="M16 3.5C16 3.5 21 9.1 21 13.5C21 16.26 18.76 18.5 16 18.5C13.24 18.5 11 16.26 11 13.5C11 9.1 16 3.5 16 3.5Z"
        fill="url(#diyaFlameOuter)"
      />
      {/* Inner luminous core */}
      <path
        d="M16 8.5C16 8.5 18.6 11.7 18.6 14C18.6 15.44 17.44 16.6 16 16.6C14.56 16.6 13.4 15.44 13.4 14C13.4 11.7 16 8.5 16 8.5Z"
        fill="#FFF8DC"
      />
      {/* Brass lamp bowl */}
      <path
        d="M6.2 18.5H25.8C25.2 22.8 21.1 25.8 16 25.8C10.9 25.8 6.8 22.8 6.2 18.5Z"
        fill="url(#diyaBowl)"
      />
      {/* Lamp rim highlight */}
      <rect x="5.5" y="17.8" width="21" height="1.7" rx="0.85" fill="#FDE68A" fillOpacity="0.85" />
      {/* Pedestal base */}
      <path d="M12.5 27.6H19.5" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.7" />
      <defs>
        <linearGradient id="diyaFlameOuter" x1="16" y1="3.5" x2="16" y2="18.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF08A" />
          <stop offset="0.55" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="diyaBowl" x1="6.2" y1="18.5" x2="25.8" y2="25.8" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FCD34D" />
          <stop offset="0.5" stopColor="#D97706" />
          <stop offset="1" stopColor="#92400E" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Delicate geometric lotus/mandala SVG watermark for hero surfaces.
 */
export function MandalaWatermark({ className = 'w-80 h-80', strokeColor = '#f5b942' }) {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  const innerPetals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="120" cy="120" r="108" stroke={strokeColor} strokeWidth="0.6" strokeDasharray="3 5" opacity="0.5" />
      <circle cx="120" cy="120" r="92" stroke={strokeColor} strokeWidth="0.8" opacity="0.45" />
      <circle cx="120" cy="120" r="66" stroke={strokeColor} strokeWidth="0.7" opacity="0.45" />
      <circle cx="120" cy="120" r="38" stroke={strokeColor} strokeWidth="0.8" opacity="0.55" />
      <circle cx="120" cy="120" r="12" stroke={strokeColor} strokeWidth="0.9" opacity="0.65" />

      {petals.map((angle) => (
        <g key={`o-${angle}`} transform={`rotate(${angle} 120 120)`}>
          <path
            d="M120 26 C133 48, 134 68, 120 82 C106 68, 107 48, 120 26Z"
            stroke={strokeColor}
            strokeWidth="0.75"
            opacity="0.42"
          />
          <circle cx="120" cy="19" r="1.8" fill={strokeColor} opacity="0.5" />
        </g>
      ))}

      {innerPetals.map((angle) => (
        <g key={`i-${angle}`} transform={`rotate(${angle} 120 120)`}>
          <path
            d="M120 62 C131 80, 130 96, 120 108 C110 96, 109 80, 120 62Z"
            stroke={strokeColor}
            strokeWidth="0.75"
            opacity="0.52"
          />
        </g>
      ))}
    </svg>
  );
}

/**
 * Crescent moon / celestial emblem for Panchang cards.
 */
export function LunarEmblem({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="28" stroke="#f5b942" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 3" />
      <circle cx="32" cy="32" r="21" fill="url(#moonGlow)" opacity="0.18" />
      <path
        d="M38 17C29.7 17 23 23.7 23 32C23 40.3 29.7 47 38 47C34.2 44.5 31.8 38.7 31.8 32C31.8 25.3 34.2 19.5 38 17Z"
        fill="url(#moonCrescent)"
      />
      <circle cx="43" cy="24" r="1.4" fill="#FEF08A" />
      <circle cx="46" cy="34" r="0.9" fill="#FDE68A" opacity="0.75" />
      <circle cx="21" cy="20" r="1" fill="#FDE68A" opacity="0.65" />
      <defs>
        <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
          <stop stopColor="#FDE68A" />
          <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="moonCrescent" x1="23" y1="17" x2="38" y2="47" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF9C3" />
          <stop offset="0.6" stopColor="#FCD34D" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  );
}