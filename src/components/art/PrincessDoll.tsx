import React from 'react';
import { EquippedOutfit } from '../../types/app';

interface PrincessDollProps {
  outfit: EquippedOutfit;
  size?: number;
  className?: string;
}

export const PrincessDoll: React.FC<PrincessDollProps> = ({
  outfit,
  size = 240,
  className = '',
}) => {
  const dressPalette = {
    dress_pink: { top: '#f472b6', skirt1: '#fbcfe8', skirt2: '#f472b6', trim: '#fdf2f8' },
    dress_lavender: { top: '#a855f7', skirt1: '#e9d5ff', skirt2: '#c084fc', trim: '#faf5ff' },
    dress_mermaid: { top: '#ec4899', skirt1: '#5eead4', skirt2: '#14b8a6', trim: '#ccfbf1' },
    dress_rainbow: { top: '#ec4899', skirt1: '#fde047', skirt2: '#a855f7', trim: '#bae6fd' },
  }[outfit.dress] || { top: '#f472b6', skirt1: '#fbcfe8', skirt2: '#f472b6', trim: '#fdf2f8' };

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 260 260" className="h-full w-full drop-shadow-lg">
        <defs>
          <radialGradient id="stageGlow" cx="50%" cy="55%" r="48%">
            <stop offset="0%" stopColor="#fdf2f8" stopOpacity="1" />
            <stop offset="100%" stopColor="#f5d0fe" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rainbowSkirt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="35%" stopColor="#fde047" />
            <stop offset="70%" stopColor="#93c5fd" />
            <stop offset="100%" stopColor="#d8b4fe" />
          </linearGradient>
        </defs>

        <circle cx="122" cy="140" r="105" fill="url(#stageGlow)" />

        {/* Wings behind character */}
        {outfit.wings === 'wings_butterfly' && (
          <g className="animate-float" opacity="0.92">
            <ellipse cx="72" cy="122" rx="34" ry="22" transform="rotate(-22 72 122)" fill="#f9a8d4" stroke="#ec4899" strokeWidth="2.5" />
            <ellipse cx="78" cy="152" rx="26" ry="18" transform="rotate(18 78 152)" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2.5" />
            <ellipse cx="168" cy="122" rx="34" ry="22" transform="rotate(22 168 122)" fill="#f9a8d4" stroke="#ec4899" strokeWidth="2.5" />
            <ellipse cx="162" cy="152" rx="26" ry="18" transform="rotate(-18 162 152)" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2.5" />
          </g>
        )}
        {outfit.wings === 'wings_fairy' && (
          <g className="animate-float" opacity="0.88">
            <path d="M105 130 C52 80 35 128 82 146 C48 164 68 190 105 154 Z" fill="#a5f3fc" stroke="#22d3ee" strokeWidth="2.5" />
            <path d="M135 130 C188 80 205 128 158 146 C192 164 172 190 135 154 Z" fill="#a5f3fc" stroke="#22d3ee" strokeWidth="2.5" />
          </g>
        )}

        {/* Back Hair */}
        <path d="M84 82 Q70 138 86 156 L154 156 Q170 138 156 82 Z" fill="#5c3a21" />

        {/* Dress / Mermaid Tail */}
        {outfit.dress === 'dress_mermaid' ? (
          <g>
            {/* Mermaid bodice */}
            <path d="M103 120 L137 120 L133 146 L107 146 Z" fill="#f472b6" stroke="#db2777" strokeWidth="2.5" />
            {/* Shimmering Mermaid Tail */}
            <path
              d="M105 146 C96 178 106 208 118 225 C102 230 92 242 98 248 C110 245 117 238 120 232 C123 238 130 245 142 248 C148 242 138 230 122 225 C134 208 144 178 135 146 Z"
              fill="#2dd4bf"
              stroke="#0d9488"
              strokeWidth="2.5"
            />
            <path d="M109 165 Q120 172 131 165 M111 182 Q120 189 129 182" fill="none" stroke="#99f6e4" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {/* Princess Gown */}
            <path d="M103 120 L137 120 L133 148 L107 148 Z" fill={dressPalette.top} />
            <path
              d="M107 146 L68 228 Q120 246 172 228 L133 146 Z"
              fill={outfit.dress === 'dress_rainbow' ? 'url(#rainbowSkirt)' : dressPalette.skirt1}
              stroke={dressPalette.skirt2}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M84 218 Q120 234 156 218" fill="none" stroke={dressPalette.trim} strokeWidth="5" strokeLinecap="round" />
            {/* Cute shoes */}
            <ellipse cx="106" cy="236" rx="9" ry="5" fill="#ec4899" />
            <ellipse cx="134" cy="236" rx="9" ry="5" fill="#ec4899" />
          </g>
        )}

        {/* Arms */}
        <path d="M103 124 Q84 142 78 152" fill="none" stroke="#fde2c4" strokeWidth="9" strokeLinecap="round" />
        <path d="M137 124 Q158 138 167 132" fill="none" stroke="#fde2c4" strokeWidth="9" strokeLinecap="round" />

        {/* Wand in right hand */}
        <g transform="translate(168, 98)">
          <line x1="0" y1="36" x2="10" y2="6" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          {outfit.wand === 'wand_heart' ? (
            <path d="M10 12 C3 4 12 -4 14 4 C16 -4 25 4 18 12 L14 17 Z" fill="#fb7185" stroke="#e11d48" strokeWidth="1.8" transform="translate(-4,-6)" />
          ) : outfit.wand === 'wand_bubble' ? (
            <g transform="translate(10, 4)">
              <circle cx="0" cy="0" r="10" fill="#e9d5ff" stroke="#a855f7" strokeWidth="2.5" />
              <circle cx="-3" cy="-3" r="3" fill="#ffffff" />
            </g>
          ) : (
            <path
              d="M11 -6 L14 2 L22 2 L16 7 L18 15 L11 10 L4 15 L6 7 L0 2 L8 2 Z"
              fill="#fde047"
              stroke="#eab308"
              strokeWidth="1.8"
            />
          )}
        </g>

        {/* Face */}
        <circle cx="120" cy="86" r="32" fill="#fde2c4" />
        {/* Hair bangs */}
        <path d="M88 80 Q95 50 120 52 Q145 50 152 80 Q138 66 120 72 Q102 66 88 80 Z" fill="#6b4423" />
        {/* Eyes */}
        <circle cx="108" cy="88" r="4.5" fill="#334155" />
        <circle cx="106.5" cy="86.5" r="1.6" fill="#ffffff" />
        <circle cx="132" cy="88" r="4.5" fill="#334155" />
        <circle cx="130.5" cy="86.5" r="1.6" fill="#ffffff" />
        {/* Cheeks & Smile */}
        <ellipse cx="99" cy="96" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.7" />
        <ellipse cx="141" cy="96" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.7" />
        <path d="M112 100 Q120 107 128 100" fill="none" stroke="#be185d" strokeWidth="2.6" strokeLinecap="round" />

        {/* Crown / Headband */}
        {outfit.crown === 'crown_tiara' && (
          <polygon points="100,58 107,38 120,50 133,38 140,58" fill="#fde047" stroke="#eab308" strokeWidth="2.5" strokeLinejoin="round" />
        )}
        {outfit.crown === 'crown_flower' && (
          <g>
            <circle cx="102" cy="57" r="6" fill="#f9a8d4" />
            <circle cx="114" cy="52" r="6.5" fill="#fbcfe8" />
            <circle cx="126" cy="52" r="6.5" fill="#f9a8d4" />
            <circle cx="138" cy="57" r="6" fill="#fbcfe8" />
            <circle cx="114" cy="52" r="2.2" fill="#fde047" />
            <circle cx="126" cy="52" r="2.2" fill="#fde047" />
          </g>
        )}
        {outfit.crown === 'crown_bunny' && (
          <g>
            <ellipse cx="106" cy="36" rx="7" ry="18" transform="rotate(-12 106 36)" fill="#ffffff" stroke="#f472b6" strokeWidth="2.5" />
            <ellipse cx="134" cy="36" rx="7" ry="18" transform="rotate(12 134 36)" fill="#ffffff" stroke="#f472b6" strokeWidth="2.5" />
          </g>
        )}
        {outfit.crown === 'crown_mermaid' && (
          <path d="M106 58 Q120 36 134 58 Z" fill="#5eead4" stroke="#0d9488" strokeWidth="2.5" />
        )}
        {outfit.crown === 'crown_none' && (
          <path d="M138 56 L149 51 L147 62 Z" fill="#f472b6" />
        )}

        {/* Companion Pet */}
        <g transform="translate(185, 175)" className="animate-bounce-soft">
          {outfit.pet === 'pet_robocat' ? (
            // Cute Blue Robot Cat inspired by Doraemon
            <g>
              <circle cx="28" cy="34" r="24" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
              <ellipse cx="28" cy="39" rx="19" ry="16" fill="#ffffff" />
              <circle cx="22" cy="28" r="5" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              <circle cx="34" cy="28" r="5" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              <circle cx="23" cy="28" r="2" fill="#1e293b" />
              <circle cx="33" cy="28" r="2" fill="#1e293b" />
              <circle cx="28" cy="34" r="4" fill="#ef4444" />
              <path d="M18 42 Q28 50 38 42" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
              <rect x="14" y="54" width="28" height="5" rx="2.5" fill="#ef4444" />
              <circle cx="28" cy="58" r="5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
            </g>
          ) : outfit.pet === 'pet_unicorn' ? (
            <g>
              <circle cx="28" cy="38" r="22" fill="#fdf2f8" stroke="#e879f9" strokeWidth="2.5" />
              <polygon points="24,18 28,2 32,18" fill="#fde047" stroke="#eab308" strokeWidth="1.5" />
              <circle cx="21" cy="35" r="2.8" fill="#334155" />
              <circle cx="35" cy="35" r="2.8" fill="#334155" />
              <path d="M22 44 Q28 49 34 44" fill="none" stroke="#ec4899" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          ) : outfit.pet === 'pet_mermaid_fish' ? (
            <g>
              <ellipse cx="28" cy="38" rx="22" ry="16" fill="#5eead4" stroke="#0d9488" strokeWidth="2.5" />
              <polygon points="48,38 62,28 62,48" fill="#f472b6" />
              <circle cx="20" cy="35" r="3" fill="#1e293b" />
              <path d="M18 44 Q24 48 30 44" fill="none" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
            </g>
          ) : (
            // Bunny Pet
            <g>
              <ellipse cx="20" cy="18" rx="6" ry="14" fill="#ffffff" stroke="#f9a8d4" strokeWidth="2.2" />
              <ellipse cx="36" cy="18" rx="6" ry="14" fill="#ffffff" stroke="#f9a8d4" strokeWidth="2.2" />
              <circle cx="28" cy="40" r="19" fill="#ffffff" stroke="#f9a8d4" strokeWidth="2.5" />
              <circle cx="22" cy="38" r="2.6" fill="#334155" />
              <circle cx="34" cy="38" r="2.6" fill="#334155" />
              <circle cx="28" cy="43" r="2.5" fill="#f472b6" />
              <path d="M23 47 Q28 51 33 47" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
