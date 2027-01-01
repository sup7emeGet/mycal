import type { AgniExpression } from '../types/mycal'

interface AgniSvgProps {
  expression: AgniExpression
  dancing: boolean
  size?: number
}

export function AgniSvg({ expression, dancing, size = 96 }: AgniSvgProps) {
  return (
    <div
      className={`relative select-none ${dancing ? 'agni-dancing' : 'agni-idle'}`}
      style={{ width: size, height: size }}
    >
      {/* Floating music notes when dancing */}
      {dancing && (
        <div className="pointer-events-none absolute inset-0 overflow-visible">
          <span
            className="agni-note-1 absolute -top-1 left-2 text-lg font-bold text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]"
          >
            ♪
          </span>
          <span
            className="agni-note-2 absolute -top-2 right-1 text-lg font-bold text-orange-300 drop-shadow-[0_0_6px_rgba(251,146,60,0.8)]"
          >
            ♫
          </span>
          <span
            className="agni-note-3 absolute -top-3 left-1/2 -translate-x-1/2 text-base font-bold text-yellow-200 drop-shadow-[0_0_6px_rgba(253,224,71,0.8)]"
          >
            ♩
          </span>
        </div>
      )}

      {/* Rising ember particles */}
      <div className="pointer-events-none absolute inset-0 overflow-visible">
        <span
          className="agni-ember absolute left-[22%] top-[18%] h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fbbf24]"
          style={
            {
              animationDelay: '0s',
              '--ember-dx': '-10px',
              '--ember-dx-end': '4px',
            } as React.CSSProperties
          }
        />
        <span
          className="agni-ember absolute right-[20%] top-[16%] h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_7px_#fb923c]"
          style={
            {
              animationDelay: '0.8s',
              '--ember-dx': '10px',
              '--ember-dx-end': '-5px',
            } as React.CSSProperties
          }
        />
        <span
          className="agni-ember absolute left-[52%] top-[10%] h-1.5 w-1.5 rounded-full bg-yellow-200 shadow-[0_0_6px_#fef08a]"
          style={
            {
              animationDelay: '1.5s',
              '--ember-dx': '6px',
              '--ember-dx-end': '-8px',
            } as React.CSSProperties
          }
        />
        <span
          className="agni-ember absolute left-[34%] top-[24%] h-1 w-1 rounded-full bg-red-400 shadow-[0_0_5px_#f87171]"
          style={
            {
              animationDelay: '2.1s',
              '--ember-dx': '-6px',
              '--ember-dx-end': '6px',
            } as React.CSSProperties
          }
        />
      </div>

      {/* Warm fire glow behind Agni */}
      <div
        className="agni-aura pointer-events-none absolute inset-3 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(251,146,60,0.42) 0%, rgba(239,68,68,0.18) 52%, transparent 74%)',
        }}
      />

      <svg
        viewBox="0 0 120 124"
        className="relative z-10 h-full w-full overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="agniFlameOuter" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#c2410c" />
            <stop offset="45%" stopColor="#ea580c" />
            <stop offset="82%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <linearGradient id="agniFlameMid" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ea580c" />
            <stop offset="55%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
          <linearGradient id="agniFlameInner" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="65%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
          <linearGradient id="agniHoodieBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="55%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#9a3412" />
          </linearGradient>
        </defs>

        {/* Swaying Flame-Tipped Tail */}
        <g className="agni-tail">
          <path
            d="M84 96 C100 94, 108 82, 104 68 C102 62, 97 64, 98 70 C100 79, 95 87, 82 90 Z"
            fill="#141416"
            stroke="#2c2c30"
            strokeWidth="1.2"
          />
          <path
            d="M104 71 C111 64, 108 53, 102 49 C103 55, 99 57, 97 62 C95 66, 100 72, 104 71 Z"
            fill="url(#agniFlameMid)"
          />
          <path
            d="M103 68 C106 64, 105 58, 102 55 C101 59, 99 61, 99 65 Z"
            fill="#fef08a"
          />
        </g>

        {/* Outer Flame Hoodie Crown */}
        <g className="agni-flame-outer">
          <path
            d="M24 66
               C15 54, 18 35, 29 29
               C26 19, 34 9, 43 16
               C46 9, 53 4, 60 2
               C67 5, 74 10, 77 17
               C86 10, 94 18, 91 29
               C102 36, 106 54, 96 66
               L92 78 L28 78 Z"
            fill="url(#agniFlameOuter)"
          />
        </g>

        {/* Mid Flame Hoodie Layer */}
        <g className="agni-flame-mid">
          <path
            d="M29 66
               C22 55, 25 39, 34 33
               C33 25, 38 17, 45 23
               C49 14, 55 10, 60 8
               C66 11, 72 15, 75 23
               C82 17, 88 25, 86 33
               C95 39, 98 55, 91 66 Z"
            fill="url(#agniFlameMid)"
          />
        </g>

        {/* Inner Golden Flame Halo */}
        <g className="agni-flame-inner">
          <path
            d="M36 62
               C31 52, 34 40, 41 36
               C44 27, 52 21, 60 17
               C68 21, 76 27, 79 36
               C86 40, 89 52, 84 62 Z"
            fill="url(#agniFlameInner)"
          />
        </g>

        {/* Cute Hoodie Body */}
        <path
          d="M33 74
             C29 82, 27 98, 32 108
             C36 113, 45 115, 60 115
             C75 115, 84 113, 88 108
             C93 98, 91 82, 87 74 Z"
          fill="url(#agniHoodieBody)"
          stroke="#7c2d12"
          strokeWidth="1.2"
        />

        {/* Hoodie Collar Drawstrings */}
        <path
          d="M51 77 L50 86 M69 77 L70 86"
          stroke="#fef08a"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="50" cy="87" r="2" fill="#fde047" />
        <circle cx="70" cy="87" r="2" fill="#fde047" />

        {/* Animated Belly Flame Emblem */}
        <g className="agni-belly-flame">
          <path
            d="M60 88
               C65 92, 70 97, 68 104
               C66 109, 54 109, 52 104
               C50 97, 55 92, 60 88 Z"
            fill="#fbbf24"
          />
          <path
            d="M60 94
               C63 97, 65 100, 64 104
               C63 107, 57 107, 56 104
               C55 100, 57 97, 60 94 Z"
            fill="#fef9c3"
          />
        </g>

        {/* Tiny Kitty Paws */}
        <ellipse
          cx="43"
          cy="112"
          rx="7"
          ry="4.5"
          fill="#141416"
          stroke="#2c2c30"
          strokeWidth="1"
        />
        <ellipse
          cx="77"
          cy="112"
          rx="7"
          ry="4.5"
          fill="#141416"
          stroke="#2c2c30"
          strokeWidth="1"
        />
        <ellipse
          cx="32"
          cy="91"
          rx="5.5"
          ry="4.2"
          fill="#141416"
          transform="rotate(-24 32 91)"
        />
        <ellipse
          cx="88"
          cy="91"
          rx="5.5"
          ry="4.2"
          fill="#141416"
          transform="rotate(24 88 91)"
        />

        {/* Kitty Head inside the Flame Hood (inspired by MyCal black cat icon!) */}
        <g>
          {/* Cat ears peeking slightly into hood */}
          <path d="M36 48 L35 28 L50 38 Z" fill="#141416" />
          <path d="M84 48 L85 28 L70 38 Z" fill="#141416" />
          <path d="M39 44 L38.5 33 L46.5 39 Z" fill="#fb923c" opacity="0.55" />
          <path d="M81 44 L81.5 33 L73.5 39 Z" fill="#fb923c" opacity="0.55" />

          {/* Rounded black cat face */}
          <path
            d="M32 58
               C32 42, 43 35, 60 35
               C77 35, 88 42, 88 58
               C88 73, 76 79, 60 79
               C44 79, 32 73, 32 58 Z"
            fill="#141416"
            stroke="#fbbf24"
            strokeWidth="1.4"
            strokeOpacity="0.45"
          />

          {/* Cute whiskers matching icon-192.png */}
          <g stroke="#e5e7eb" strokeWidth="1.8" strokeLinecap="round" opacity="0.9">
            <line x1="25" y1="56" x2="34" y2="57" />
            <line x1="23" y1="62" x2="33" y2="62" />
            <line x1="26" y1="68" x2="34" y2="66" />
            <line x1="95" y1="56" x2="86" y2="57" />
            <line x1="97" y1="62" x2="87" y2="62" />
            <line x1="94" y1="68" x2="86" y2="66" />
          </g>

          {/* Dynamic Expressions (8 moods) */}
          <AgniFace expression={expression} />
        </g>
      </svg>
    </div>
  )
}

function AgniFace({ expression }: { expression: AgniExpression }) {
  switch (expression) {
    case 'happy':
      return (
        <g>
          {/* Classic big icon-inspired white oval eyes */}
          <ellipse cx="49" cy="58" rx="9" ry="7.8" fill="#ffffff" />
          <ellipse cx="71" cy="58" rx="9" ry="7.8" fill="#ffffff" />
          <ellipse cx="49" cy="58" rx="2.6" ry="5.5" fill="#141416" />
          <ellipse cx="71" cy="58" rx="2.6" ry="5.5" fill="#141416" />
          <circle cx="47.2" cy="55.2" r="1.4" fill="#ffffff" />
          <circle cx="69.2" cy="55.2" r="1.4" fill="#ffffff" />
          {/* Rosy cheeks */}
          <ellipse cx="39" cy="66" rx="4" ry="2" fill="#fb7185" opacity="0.45" />
          <ellipse cx="81" cy="66" rx="4" ry="2" fill="#fb7185" opacity="0.45" />
          {/* Happy cat mouth */}
          <path
            d="M55 68 Q57.5 72 60 68 Q62.5 72 65 68"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )

    case 'curious':
      return (
        <g>
          <ellipse cx="49" cy="57" rx="8.5" ry="8.5" fill="#ffffff" />
          <ellipse cx="71" cy="59" rx="7.8" ry="6.8" fill="#ffffff" />
          <circle cx="51" cy="56" r="3.4" fill="#141416" />
          <circle cx="72.5" cy="58" r="2.8" fill="#141416" />
          <circle cx="52" cy="54.5" r="1.2" fill="#ffffff" />
          {/* Raised brow */}
          <path
            d="M42 46 Q49 43 55 46"
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="60" cy="69" r="2.3" fill="none" stroke="#fef3c7" strokeWidth="1.7" />
          <text x="90" y="39" fontSize="14" fontWeight="bold" fill="#fde047">
            ?
          </text>
        </g>
      )

    case 'sleepy':
      return (
        <g>
          {/* Half-closed serene sleepy eyes */}
          <path
            d="M41 59 Q49 65 57 59"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M63 59 Q71 65 79 59"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M57 69 Q60 71 63 69"
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <text x="88" y="37" fontSize="10" fontWeight="bold" fill="#c7d2fe">
            z
          </text>
          <text x="95" y="29" fontSize="13" fontWeight="bold" fill="#e0e7ff">
            Z
          </text>
        </g>
      )

    case 'hyped':
      return (
        <g>
          {/* Big bright eyes with star pupils */}
          <ellipse cx="49" cy="57" rx="9.5" ry="8.8" fill="#ffffff" />
          <ellipse cx="71" cy="57" rx="9.5" ry="8.8" fill="#ffffff" />
          <path
            d="M49 51 L50.8 55.2 L55 56.5 L50.8 58.2 L49 62.5 L47.2 58.2 L43 56.5 L47.2 55.2 Z"
            fill="#f59e0b"
          />
          <path
            d="M71 51 L72.8 55.2 L77 56.5 L72.8 58.2 L71 62.5 L69.2 58.2 L65 56.5 L69.2 55.2 Z"
            fill="#f59e0b"
          />
          {/* Excited open smile */}
          <path
            d="M54 68 Q60 75 66 68 Z"
            fill="#fb7185"
            stroke="#fef3c7"
            strokeWidth="1.2"
          />
          <ellipse cx="39" cy="65" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.6" />
          <ellipse cx="81" cy="65" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.6" />
        </g>
      )

    case 'proud':
      return (
        <g>
          {/* Happy confident ^ ^ arcs */}
          <path
            d="M41 61 Q49 51 57 61"
            fill="none"
            stroke="#fde047"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M63 61 Q71 51 79 61"
            fill="none"
            stroke="#fde047"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <ellipse cx="40" cy="66" rx="4" ry="2" fill="#fb7185" opacity="0.5" />
          <ellipse cx="80" cy="66" rx="4" ry="2" fill="#fb7185" opacity="0.5" />
          {/* Proud grin */}
          <path
            d="M54 67 Q60 73 67 66"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )

    case 'thinking':
      return (
        <g>
          <ellipse cx="49" cy="58" rx="8.6" ry="7.6" fill="#ffffff" />
          <ellipse cx="71" cy="58" rx="8.6" ry="7.6" fill="#ffffff" />
          {/* Looking up right */}
          <circle cx="52.5" cy="55" r="3" fill="#141416" />
          <circle cx="74.5" cy="55" r="3" fill="#141416" />
          {/* Slight wavy mouth */}
          <path
            d="M55 69 Q58 67 60 69 Q62 71 65 69"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Floating thought dots */}
          <circle cx="91" cy="40" r="2.2" fill="#fde68a" />
          <circle cx="96" cy="33" r="3.1" fill="#fef08a" />
        </g>
      )

    case 'love':
      return (
        <g>
          <ellipse cx="49" cy="58" rx="9" ry="8" fill="#ffffff" />
          <ellipse cx="71" cy="58" rx="9" ry="8" fill="#ffffff" />
          {/* Heart eyes */}
          <path
            d="M49 62 C44 58, 43 53, 46.8 53 C48.2 53, 49 54.4, 49 54.4 C49 54.4, 49.8 53, 51.2 53 C55 53, 54 58, 49 62 Z"
            fill="#f43f5e"
          />
          <path
            d="M71 62 C66 58, 65 53, 68.8 53 C70.2 53, 71 54.4, 71 54.4 C71 54.4, 71.8 53, 73.2 53 C77 53, 76 58, 71 62 Z"
            fill="#f43f5e"
          />
          <ellipse cx="38" cy="66" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.65" />
          <ellipse cx="82" cy="66" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.65" />
          <path
            d="M55 68 Q57.5 71 60 68 Q62.5 71 65 68"
            fill="none"
            stroke="#fecdd3"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )

    case 'chill':
    default:
      return (
        <g>
          <ellipse cx="49" cy="58" rx="8.8" ry="6.2" fill="#ffffff" />
          <ellipse cx="71" cy="58" rx="8.8" ry="6.2" fill="#ffffff" />
          {/* Cool half-lids */}
          <rect x="40" y="51" width="18" height="6" fill="#141416" />
          <rect x="62" y="51" width="18" height="6" fill="#141416" />
          <ellipse cx="49" cy="59.5" rx="2.6" ry="3.2" fill="#141416" />
          <ellipse cx="71" cy="59.5" rx="2.6" ry="3.2" fill="#141416" />
          <path
            d="M55 68.5 Q60 71 65 68"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>
      )
  }
}
