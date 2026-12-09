import React from 'react';

export const CastleBackdrop: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-pink-100/75 via-purple-50/90 to-sky-100/80">
      {/* Soft clouds */}
      <div className="animate-float absolute left-6 top-16 h-16 w-40 rounded-full bg-white/70 blur-[1px]" />
      <div className="animate-float absolute right-10 top-24 h-20 w-48 rounded-full bg-white/65 blur-[1px]" style={{ animationDelay: '1.2s' }} />

      {/* Distant Pastel Castle Silhouette */}
      <svg
        viewBox="0 0 1200 320"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-52 w-full opacity-45 md:h-64"
      >
        <path d="M0 240 Q300 170 600 220 Q900 270 1200 200 L1200 320 L0 320 Z" fill="#fbcfe8" />
        <path d="M0 265 Q350 225 700 260 Q980 285 1200 240 L1200 320 L0 320 Z" fill="#ddd6fe" />
        {/* Tiny castle silhouette */}
        <g transform="translate(880, 70)" fill="#f9a8d4" opacity="0.8">
          <rect x="20" y="75" width="32" height="90" rx="4" />
          <polygon points="16,75 36,40 56,75" fill="#c084fc" />
          <rect x="60" y="55" width="54" height="110" rx="6" />
          <polygon points="54,55 87,12 120,55" fill="#f472b6" />
          <rect x="122" y="75" width="32" height="90" rx="4" />
          <polygon points="118,75 138,40 158,75" fill="#c084fc" />
        </g>
      </svg>
    </div>
  );
};
