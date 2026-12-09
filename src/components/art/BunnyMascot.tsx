import React from 'react';

interface BunnyMascotProps {
  mood?: 'happy' | 'excited' | 'thinking' | 'sleepy';
  size?: number;
  className?: string;
  onClick?: () => void;
}

export const BunnyMascot: React.FC<BunnyMascotProps> = ({
  mood = 'happy',
  size = 130,
  className = '',
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Bạn Thỏ Bông"
      className={`group relative inline-flex items-center justify-center focus:outline-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 160 160" className="h-full w-full drop-shadow-md transition-transform group-hover:scale-105">
        <defs>
          <radialGradient id="bunnyGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fdf2f8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#fbcfe8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="80" cy="86" r="72" fill="url(#bunnyGlow)" />

        {/* Left & Right floppy ears */}
        <g className={mood === 'excited' ? 'animate-wiggle origin-[80px_60px]' : ''}>
          <ellipse cx="56" cy="40" rx="14" ry="32" transform="rotate(-14 56 40)" fill="#ffffff" stroke="#f9a8d4" strokeWidth="3.5" />
          <ellipse cx="56" cy="42" rx="7.5" ry="20" transform="rotate(-14 56 42)" fill="#fbcfe8" />
          <ellipse cx="104" cy="40" rx="14" ry="32" transform="rotate(14 104 40)" fill="#ffffff" stroke="#f9a8d4" strokeWidth="3.5" />
          <ellipse cx="104" cy="42" rx="7.5" ry="20" transform="rotate(14 104 42)" fill="#fbcfe8" />
        </g>

        {/* Mini Princess Crown */}
        <polygon
          points="66,46 72,32 80,41 88,32 94,46"
          fill="#fde047"
          stroke="#f59e0b"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="80" cy="41" r="2.8" fill="#ec4899" />

        {/* Body */}
        <ellipse cx="80" cy="126" rx="33" ry="26" fill="#ffffff" stroke="#f9a8d4" strokeWidth="3.5" />
        <path d="M55 118 Q80 132 105 118 L108 139 Q80 148 52 139 Z" fill="#f472b6" opacity="0.85" />

        {/* Head */}
        <ellipse cx="80" cy="82" rx="42" ry="36" fill="#ffffff" stroke="#f9a8d4" strokeWidth="3.5" />

        {/* Rosy cheeks */}
        <ellipse cx="53" cy="88" rx="8" ry="5" fill="#fda4af" opacity="0.7" />
        <ellipse cx="107" cy="88" rx="8" ry="5" fill="#fda4af" opacity="0.7" />

        {/* Eyes based on mood */}
        {mood === 'sleepy' ? (
          <>
            <path d="M58 78 Q64 84 70 78" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            <path d="M90 78 Q96 84 102 78" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : mood === 'excited' ? (
          <>
            <path d="M58 80 Q64 72 70 80" fill="none" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M90 80 Q96 72 102 80" fill="none" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="64" cy="78" r="5.5" fill="#334155" />
            <circle cx="62" cy="76" r="2" fill="#ffffff" />
            <circle cx="96" cy="78" r="5.5" fill="#334155" />
            <circle cx="94" cy="76" r="2" fill="#ffffff" />
          </>
        )}

        {/* Cute pink nose & mouth */}
        <ellipse cx="80" cy="86" rx="4" ry="3" fill="#f472b6" />
        {mood === 'sleepy' ? (
          <circle cx="80" cy="95" r="3" fill="#fb7185" />
        ) : mood === 'thinking' ? (
          <path d="M75 95 Q80 93 85 95" fill="none" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path d="M72 93 Q80 101 88 93" fill="none" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
        )}

        {/* Paws */}
        <ellipse cx="52" cy="122" rx="9" ry="7" fill="#ffffff" stroke="#f9a8d4" strokeWidth="3" />
        <ellipse cx="108" cy="122" rx="9" ry="7" fill="#ffffff" stroke="#f9a8d4" strokeWidth="3" />

        {/* Sparkle */}
        <path
          d="M132 38 L135 45 L142 48 L135 51 L132 58 L129 51 L122 48 L129 45 Z"
          fill="#fde047"
          className="animate-sparkle"
        />
      </svg>
    </button>
  );
};
