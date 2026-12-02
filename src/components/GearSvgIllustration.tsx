import { GearSvgType } from '../types/budget';

interface GearSvgIllustrationProps {
  type?: GearSvgType;
  label: string;
}

export function GearSvgIllustration({
  type = 'generic',
  label,
}: GearSvgIllustrationProps) {
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EFECE2] to-[#E5E1D6] p-6"
      role="img"
      aria-label={`Ilustrasi studio ${label}`}
    >
      {type === 'matras' && (
        <svg viewBox="0 0 240 180" className="h-full w-full max-w-[200px]">
          <ellipse cx="120" cy="142" rx="74" ry="12" fill="#292E2A" fillOpacity="0.08" />
          {/* Rolled sleeping mat body */}
          <rect
            x="48"
            y="66"
            width="136"
            height="62"
            rx="28"
            fill="#789477"
            stroke="#1D4232"
            strokeWidth="2.5"
          />
          {/* Spiral roll end */}
          <ellipse
            cx="176"
            cy="97"
            rx="20"
            ry="31"
            fill="#DDE7D9"
            stroke="#1D4232"
            strokeWidth="2.5"
          />
          <path
            d="M176 74 C186 74 191 84 191 97 C191 108 184 117 175 117 C167 117 163 108 163 97 C163 88 169 82 175 82 C180 82 183 88 183 96"
            fill="none"
            stroke="#285A43"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Compression straps */}
          <rect x="78" y="65" width="12" height="64" rx="3" fill="#292E2A" />
          <rect x="128" y="65" width="12" height="64" rx="3" fill="#292E2A" />
          <rect x="76" y="92" width="16" height="10" rx="2" fill="#E5E1D6" />
          <rect x="126" y="92" width="16" height="10" rx="2" fill="#E5E1D6" />
        </svg>
      )}

      {type === 'headlamp' && (
        <svg viewBox="0 0 240 180" className="h-full w-full max-w-[200px]">
          <ellipse cx="120" cy="144" rx="68" ry="11" fill="#292E2A" fillOpacity="0.08" />
          {/* Elastic headband */}
          <path
            d="M52 94 C52 54 188 54 188 94 C188 122 162 132 120 132 C78 132 52 122 52 94 Z"
            fill="none"
            stroke="#285A43"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M52 94 C52 54 188 54 188 94"
            fill="none"
            stroke="#789477"
            strokeWidth="4"
            strokeDasharray="8 6"
          />
          {/* Lamp housing */}
          <rect
            x="92"
            y="84"
            width="56"
            height="42"
            rx="10"
            fill="#292E2A"
            stroke="#1D4232"
            strokeWidth="2.5"
          />
          {/* Main LED lens */}
          <circle cx="116" cy="105" r="13" fill="#DDE7D9" stroke="#789477" strokeWidth="2.5" />
          <circle cx="116" cy="105" r="6" fill="#FFFFFF" />
          {/* Secondary red/flood LED */}
          <circle cx="137" cy="99" r="4" fill="#E5E1D6" />
          <rect x="110" y="79" width="20" height="6" rx="2" fill="#789477" />
        </svg>
      )}

      {type === 'kompor' && (
        <svg viewBox="0 0 240 180" className="h-full w-full max-w-[200px]">
          <ellipse cx="120" cy="148" rx="66" ry="10" fill="#292E2A" fillOpacity="0.08" />
          {/* Fuel canister base */}
          <path
            d="M84 114 C84 102 156 102 156 114 L158 142 L82 142 Z"
            fill="#285A43"
            stroke="#1D4232"
            strokeWidth="2.5"
          />
          <rect x="108" y="96" width="24" height="10" rx="2" fill="#858980" />
          {/* Valve stem & regulator knob */}
          <rect x="115" y="76" width="10" height="22" fill="#292E2A" />
          <path d="M125 84 L148 84" stroke="#292E2A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="151" cy="84" r="5" fill="#789477" stroke="#292E2A" strokeWidth="2" />
          {/* Burner head */}
          <rect x="100" y="64" width="40" height="13" rx="4" fill="#292E2A" />
          {/* Folding pot supports */}
          <path d="M104 64 L82 48 L108 56" fill="none" stroke="#1D4232" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M136 64 L158 48 L132 56" fill="none" stroke="#1D4232" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M120 64 L120 46" stroke="#1D4232" strokeWidth="3.2" strokeLinecap="round" />
          {/* Subtle flame accents */}
          <path
            d="M111 58 Q114 49 120 55 Q126 49 129 58"
            fill="none"
            stroke="#789477"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      )}

      {type === 'generic' && (
        <svg viewBox="0 0 240 180" className="h-full w-full max-w-[200px]">
          <path
            d="M40 132 L104 54 L144 102 L166 76 L204 132 Z"
            fill="#789477"
            fillOpacity="0.35"
            stroke="#285A43"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
