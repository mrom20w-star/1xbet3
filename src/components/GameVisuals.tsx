import React from 'react';

export const CrashPlaneSvg: React.FC<{ className?: string }> = ({ className = 'h-12 w-16' }) => (
  <svg viewBox="0 0 96 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M4 38L19 33L16 42L4 38Z" fill="#FFE400" />
    <path d="M8 38L19 35L17 40L8 38Z" fill="#FF6A00" />
    <path d="M18 33L12 16H24L34 30L18 33Z" fill="#EA580C" />
    <path d="M15 17H22L28 28H20L15 17Z" fill="#FB923C" />
    <path
      d="M16 34C24 27 48 22 72 24C84 25 91 29 93 33C91 37 83 41 68 42C45 43 26 41 16 37V34Z"
      fill="url(#planeBody)"
    />
    <path d="M58 24.5C65 21.5 74 22.5 79 27.5C73 28.5 64 28 58 24.5Z" fill="#38BDF8" />
    <path
      d="M62 24.8C67 23.2 72 23.8 75.5 26.6"
      stroke="#E0F2FE"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M38 33L28 50H44L56 35L38 33Z" fill="#F97316" />
    <path d="M40 34L32 47H42L51 35L40 34Z" fill="#FACC15" />
    <circle cx="92" cy="33" r="3" fill="#FACC15" />
    <ellipse cx="93" cy="33" rx="2" ry="11" fill="#FFFFFF" fillOpacity="0.45" />
    <defs>
      <linearGradient id="planeBody" x1="16" y1="24" x2="90" y2="40" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FF6A00" />
        <stop offset="0.6" stopColor="#FB923C" />
        <stop offset="1" stopColor="#FACC15" />
      </linearGradient>
    </defs>
  </svg>
);

/* Circular wooden coin disc matching the video's Apple of Fortune board */
export const AppleTileSvg: React.FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = 'size-full',
}) => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="40" cy="42.5" r="35.5" fill="#140702" fillOpacity="0.52" />
    <circle
      cx="40"
      cy="40"
      r="35.5"
      fill={active ? 'url(#discActiveOuter)' : 'url(#discIdleOuter)'}
      stroke={active ? '#A44F1E' : '#3C1807'}
      strokeWidth="2"
    />
    <circle
      cx="40"
      cy="40"
      r="31"
      fill={active ? 'url(#discActiveInner)' : 'url(#discIdleInner)'}
      stroke="#250D03"
      strokeOpacity="0.65"
      strokeWidth="1.2"
    />
    {/* Soft top rim specular highlight */}
    <path
      d="M18 19C25 12.5 55 12.5 62 19"
      stroke="#D97736"
      strokeOpacity={active ? '0.45' : '0.28'}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Rich curved wood grain streaks */}
    <path
      d="M14 27C27 25 53 25 66 27M11 35C26 33.5 54 33.5 69 35M11 44C26 42.5 54 42.5 69 44M15 52C28 53.5 52 53.5 65 52M21 59C31 60.5 49 60.5 59 59"
      stroke="#230B02"
      strokeOpacity="0.38"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
    <path
      d="M17 23C29 21.5 51 21.5 63 23M14 39.5C28 38.5 52 38.5 66 39.5M18 55.5C30 57 50 57 62 55.5"
      stroke="#B4622D"
      strokeOpacity="0.22"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    {active && (
      <g>
        {/* Warm recessed dark circle + orange-amber backlit aura */}
        <circle cx="40" cy="40" r="24" fill="#2A1105" fillOpacity="0.72" />
        <circle cx="40" cy="40" r="23" fill="url(#activeCrestGlow)" />
        {/* Stem & glowing leaf */}
        <path
          d="M40 25C40 21 42.3 18 45 17"
          stroke="#FB923C"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M41.3 22C45 18 50.2 18.5 51.2 21.8C48 23.6 43.8 23.5 41.3 22Z"
          fill="#F97316"
          stroke="#FED7AA"
          strokeOpacity="0.55"
          strokeWidth="0.7"
        />
        {/* Glowing carved apple emblem matching video */}
        <path
          d="M40 27.5C34.8 24.7 26.2 27.8 26.2 38.2C26.2 47.4 32.8 54.8 37.6 54.8C39 54.8 39.5 53.9 40 53.9C40.5 53.9 41 54.8 42.4 54.8C47.2 54.8 53.8 47.4 53.8 38.2C53.8 27.8 45.2 24.7 40 27.5Z"
          fill="url(#miniActiveApple)"
          stroke="#FDBA74"
          strokeWidth="1.4"
        />
        <path
          d="M32.5 32.8C30.4 35.2 30 39.6 31.2 43.2"
          stroke="#FFEDD5"
          strokeOpacity="0.6"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    )}
    <defs>
      <radialGradient id="discIdleOuter" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(29 22) rotate(52) scale(58)">
        <stop stopColor="#9A5026" />
        <stop offset="0.68" stopColor="#6B3314" />
        <stop offset="1" stopColor="#3B1807" />
      </radialGradient>
      <radialGradient id="discIdleInner" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(31 24) rotate(50) scale(48)">
        <stop stopColor="#89441E" />
        <stop offset="1" stopColor="#461E0A" />
      </radialGradient>
      <radialGradient id="discActiveOuter" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(29 22) rotate(52) scale(58)">
        <stop stopColor="#984C21" />
        <stop offset="1" stopColor="#421A07" />
      </radialGradient>
      <radialGradient id="discActiveInner" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(33 26) rotate(50) scale(46)">
        <stop stopColor="#6D3212" />
        <stop offset="1" stopColor="#2F1205" />
      </radialGradient>
      <radialGradient id="activeCrestGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FB923C" stopOpacity="0.62" />
        <stop offset="65%" stopColor="#EA580C" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="miniActiveApple" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(35 33) rotate(55) scale(24)">
        <stop stopColor="#FED7AA" />
        <stop offset="0.4" stopColor="#F97316" />
        <stop offset="1" stopColor="#9A3412" />
      </radialGradient>
    </defs>
  </svg>
);

export const GoodAppleSvg: React.FC<{ className?: string }> = ({ className = 'size-full' }) => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="40" cy="42.5" r="35.5" fill="#140702" fillOpacity="0.52" />
    <circle cx="40" cy="40" r="35.5" fill="#632E12" stroke="#3B1807" strokeWidth="2" />
    <circle cx="40" cy="40" r="31" fill="#4B220C" stroke="#250D03" strokeOpacity="0.5" strokeWidth="1.2" />
    <path
      d="M14 27C27 25 53 25 66 27M12 40C26 39 54 39 68 40M15 53C28 54.5 52 54.5 65 53"
      stroke="#250D03"
      strokeOpacity="0.38"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    {/* Soft shadow under apple */}
    <ellipse cx="40" cy="60.5" rx="16" ry="5" fill="#190802" fillOpacity="0.6" />
    {/* Stem & bright green leaf */}
    <path d="M40 25C40 19 42.5 14.5 46 13" stroke="#854D0E" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M41 20C46 13.5 54 14.5 55 20.5C50 23.5 44.5 22.5 41 20Z" fill="#22C55E" />
    <path d="M42.5 19.5C46 17.5 50 17.8 52.5 19.5" stroke="#86EFAC" strokeWidth="1" strokeLinecap="round" />
    {/* Crisp red apple */}
    <path
      d="M40 26.5C33.5 22.8 22.5 25.8 22.5 39.2C22.5 51.2 31 60.5 37 60.5C38.8 60.5 39.4 59.4 40 59.4C40.6 59.4 41.2 60.5 43 60.5C49 60.5 57.5 51.2 57.5 39.2C57.5 25.8 46.5 22.8 40 26.5Z"
      fill="url(#goodAppleGrad)"
    />
    <ellipse cx="30.5" cy="36.5" rx="3.4" ry="7" transform="rotate(-18 30.5 36.5)" fill="#FFFFFF" fillOpacity="0.56" />
    <circle cx="33.5" cy="46.5" r="1.6" fill="#FFFFFF" fillOpacity="0.34" />
    <defs>
      <radialGradient id="goodAppleGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 33) rotate(55) scale(33)">
        <stop stopColor="#FF6B6B" />
        <stop offset="0.52" stopColor="#DC2626" />
        <stop offset="1" stopColor="#7F1D1D" />
      </radialGradient>
    </defs>
  </svg>
);

export const BadAppleSvg: React.FC<{ className?: string }> = ({ className = 'size-full' }) => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="40" cy="42.5" r="35.5" fill="#140702" fillOpacity="0.52" />
    <circle cx="40" cy="40" r="35.5" fill="#5A280F" stroke="#361606" strokeWidth="2" />
    <circle cx="40" cy="40" r="31" fill="#431C09" stroke="#230D03" strokeOpacity="0.5" strokeWidth="1.2" />
    <path
      d="M14 27C27 25 53 25 66 27M12 40C26 39 54 39 68 40M15 53C28 54.5 52 54.5 65 53"
      stroke="#230D03"
      strokeOpacity="0.38"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <ellipse cx="40" cy="60.5" rx="13" ry="4" fill="#180802" fillOpacity="0.58" />
    {/* Eaten Apple Core matching the video */}
    <path d="M40 24.5C39.5 19.5 38 16 35.5 14" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
    {/* Pale cream bitten middle core */}
    <path
      d="M32 29C35.5 34.5 35.5 46.5 32 52.5H48C44.5 46.5 44.5 34.5 48 29H32Z"
      fill="#FEF3C7"
    />
    {/* Top red-brown bitten cap */}
    <path
      d="M40 25.5C34 22.8 27 25 25.8 31.2C29.5 30.8 33.2 31.8 36 30.6C38 29.8 42 29.8 44 30.6C46.8 31.8 50.5 30.8 54.2 31.2C53 25 46 22.8 40 25.5Z"
      fill="url(#coreCapGrad)"
    />
    {/* Bottom red-brown bitten base */}
    <path
      d="M26.5 50.5C28.5 57.2 34 60 37.5 60C39 60 39.5 59 40 59C40.5 59 41 60 42.5 60C46 60 51.5 57.2 53.5 50.5C49.5 51.2 46 49.8 43 50.6C41 51.1 39 51.1 37 50.6C34 49.8 30.5 51.2 26.5 50.5Z"
      fill="url(#coreCapGrad)"
    />
    {/* Subtle bite shadow + seeds */}
    <path d="M36.8 36.5C37.8 38.2 37.6 42.5 36.5 44.5" stroke="#D97706" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
    <ellipse cx="38" cy="40.5" rx="1.4" ry="2.6" transform="rotate(-12 38 40.5)" fill="#57260B" />
    <ellipse cx="42.2" cy="41.2" rx="1.4" ry="2.6" transform="rotate(12 42.2 41.2)" fill="#57260B" />
    <defs>
      <linearGradient id="coreCapGrad" x1="26" y1="24" x2="54" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EF4444" />
        <stop offset="1" stopColor="#881313" />
      </linearGradient>
    </defs>
  </svg>
);

export const OrchardTreeBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 400 720"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="orchardSun" cx="34%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.58" />
        <stop offset="32%" stopColor="#0D9488" stopOpacity="0.56" />
        <stop offset="68%" stopColor="#07443B" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#021815" stopOpacity="0.99" />
      </radialGradient>
      <radialGradient id="cyanMistGlow" cx="28%" cy="44%" r="48%">
        <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.46" />
        <stop offset="48%" stopColor="#14B8A6" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#042F2E" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sunBeam" x1="0.1" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#99F6E4" stopOpacity="0.32" />
        <stop offset="60%" stopColor="#2DD4BF" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="trunkWood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#140903" />
        <stop offset="32%" stopColor="#522B14" />
        <stop offset="65%" stopColor="#2F1709" />
        <stop offset="100%" stopColor="#0E0602" />
      </linearGradient>
      <filter id="softBokeh" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter id="heavyBokeh" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </defs>

    {/* Deep enchanted forest base + cyan/emerald volumetric light */}
    <rect width="400" height="720" fill="#031C18" />
    <rect width="400" height="720" fill="url(#orchardSun)" />
    <rect width="400" height="720" fill="url(#cyanMistGlow)" />

    {/* Distant misty woodland trunks */}
    <g filter="url(#softBokeh)" opacity="0.55">
      <path d="M0 720V220C24 250 38 430 48 720H0Z" fill="#031814" />
      <path d="M58 720C64 520 70 330 58 170H86C80 330 84 520 96 720H58Z" fill="#063129" />
      <path d="M352 720C342 520 345 350 365 180H400V720H352Z" fill="#031814" />
    </g>

    {/* Diagonal sunlit mist beams */}
    <polygon points="35,0 175,0 325,720 110,720" fill="url(#sunBeam)" filter="url(#heavyBokeh)" />
    <polygon points="185,0 295,0 400,560 250,560" fill="url(#sunBeam)" filter="url(#heavyBokeh)" />

    {/* Main giant central enchanted tree trunk & sprawling branches */}
    <g filter="url(#softBokeh)" opacity="0.88">
      <path
        d="M168 720C188 575 198 415 186 270C170 180 95 142 14 114L38 66C118 100 180 132 224 176C256 118 306 82 384 56L396 104C328 132 288 184 282 286C276 430 302 585 352 720H168Z"
        fill="url(#trunkWood)"
      />
      {/* Warm sunlit edge on left side of trunk */}
      <path d="M196 320C208 425 214 570 202 720" stroke="#6B3A1B" strokeOpacity="0.55" strokeWidth="9" strokeLinecap="round" />
      <path d="M242 325C250 430 264 560 288 720" stroke="#100802" strokeOpacity="0.65" strokeWidth="11" strokeLinecap="round" />
    </g>

    {/* Lush green canopy + glowing lime bokeh leaves matching 00:00 */}
    <g filter="url(#heavyBokeh)">
      <circle cx="84" cy="110" r="88" fill="#0A4E37" opacity="0.72" />
      <circle cx="298" cy="95" r="96" fill="#073D2A" opacity="0.78" />
      <circle cx="195" cy="48" r="100" fill="#0E5E40" opacity="0.68" />
      <circle cx="158" cy="242" r="46" fill="#4ADE80" opacity="0.34" />
      <circle cx="182" cy="272" r="32" fill="#A3E635" opacity="0.42" />
    </g>

    {/* Crisp backlit firefly / lime leaf glow orbs */}
    <g filter="url(#softBokeh)">
      {[
        [146, 224, 11, '#A3E635', 0.72],
        [168, 250, 9, '#84CC16', 0.78],
        [124, 254, 7, '#BEF264', 0.64],
        [190, 286, 12, '#A3E635', 0.62],
        [218, 232, 8, '#4ADE80', 0.56],
        [248, 305, 9, '#A3E635', 0.46],
        [108, 315, 7, '#86EFAC', 0.48],
        [278, 178, 9, '#4ADE80', 0.5],
        [174, 206, 7, '#D9F99D', 0.65],
      ].map(([cx, cy, r, fill, op], i) => (
        <circle
          key={i}
          cx={Number(cx)}
          cy={Number(cy)}
          r={Number(r)}
          fill={String(fill)}
          opacity={Number(op)}
        />
      ))}
    </g>
  </svg>
);

export const SportsDoodlePattern: React.FC = () => (
  <svg
    viewBox="0 0 420 260"
    preserveAspectRatio="xMidYMid slice"
    className="h-full w-full bg-[#e4e8ec]"
    aria-hidden="true"
  >
    <defs>
      <pattern id="sportsDoodle" width="140" height="140" patternUnits="userSpaceOnUse">
        <g stroke="#bcc4cd" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Soccer / Basketball */}
          <circle cx="28" cy="28" r="15" />
          <path d="M16 20C22 25 34 25 40 20M28 13V43M13 28H43" />
          {/* Billiard ball 8 */}
          <circle cx="92" cy="26" r="13" />
          <circle cx="92" cy="26" r="5" />
          {/* Trophy */}
          <path d="M55 62H73L70 78C69 83 60 83 58 78L55 62Z" />
          <path d="M55 66H49C47 66 47 73 51 74L56 75M73 66H79C81 66 81 73 77 74L72 75" />
          <path d="M64 82V90M57 90H71" />
          {/* Dice */}
          <rect x="104" y="68" width="22" height="22" rx="4" transform="rotate(-12 115 79)" />
          <circle cx="111" cy="75" r="1.3" fill="#bcc4cd" />
          <circle cx="119" cy="83" r="1.3" fill="#bcc4cd" />
          {/* Volleyball */}
          <circle cx="24" cy="108" r="14" />
          <path d="M13 101C20 106 28 106 36 102M24 94C21 104 22 114 27 121" />
          {/* Whistle / Stopwatch */}
          <circle cx="88" cy="112" r="13" />
          <path d="M88 104V112L93 115M84 96H92" />
          {/* Tennis / Shuttle */}
          <path d="M118 118L130 130M115 115C110 110 114 101 121 103C128 105 123 116 115 115Z" />
        </g>
      </pattern>
    </defs>
    <rect width="420" height="260" fill="url(#sportsDoodle)" />
    <rect width="420" height="260" fill="url(#fadeBottom)" />
    <defs>
      <linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e4e8ec" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#e4e8ec" stopOpacity="0.55" />
      </linearGradient>
    </defs>
  </svg>
);

export const AcesCoverArt: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <div
    className={`relative overflow-hidden bg-gradient-to-br from-[#0c1b33] via-[#132f5c] to-[#0a1428] flex items-center justify-center ${className}`}
  >
    <svg viewBox="0 0 220 150" className="w-full h-full" aria-hidden="true">
      <defs>
        <radialGradient id="acesGlow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0C1B33" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="220" height="150" fill="url(#acesGlow)" />
      <g transform="translate(46 28) rotate(-14)">
        <rect width="54" height="78" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="8" y="18" fill="#0F172A" fontSize="14" fontWeight="800">A</text>
        <text x="27" y="49" textAnchor="middle" fill="#0F172A" fontSize="26">♠</text>
      </g>
      <g transform="translate(72 20) rotate(-4)">
        <rect width="54" height="78" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="8" y="18" fill="#DC2626" fontSize="14" fontWeight="800">A</text>
        <text x="27" y="49" textAnchor="middle" fill="#DC2626" fontSize="26">♥</text>
      </g>
      <g transform="translate(98 20) rotate(5)">
        <rect width="54" height="78" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="8" y="18" fill="#DC2626" fontSize="14" fontWeight="800">A</text>
        <text x="27" y="49" textAnchor="middle" fill="#DC2626" fontSize="26">♦</text>
      </g>
      <g transform="translate(124 28) rotate(14)">
        <rect width="54" height="78" rx="7" fill="#FFFFFF" stroke="#FBBF24" strokeWidth="1.5" />
        <text x="8" y="18" fill="#0F172A" fontSize="14" fontWeight="800">A</text>
        <text x="27" y="49" textAnchor="middle" fill="#0F172A" fontSize="26">♣</text>
      </g>
    </svg>
  </div>
);
