import React from 'react';

/**
 * Subtle 3D abstract orbital geometry for the welcome banners on both dashboards.
 * Pure vector/layered gradients matched to ORBI's palette (purple, lilac, fuchsia, white)
 * with compositor-friendly hover micro-response and zero continuous distracting loops.
 */
export function BannerOrbitalSculpture({
  variant = 'student',
}: {
  variant?: 'student' | 'lawyer';
}) {
  const isLawyer = variant === 'lawyer';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute -right-10 sm:-right-4 -top-10 -bottom-10 w-[300px] sm:w-[400px] lg:w-[460px] overflow-hidden opacity-85"
    >
      {/* Ambient volumetric halo behind the geometric assembly */}
      <div
        className="absolute right-6 top-1/2 -translate-y-1/2 w-[260px] h-[260px] rounded-full blur-3xl"
        style={{
          background: isLawyer
            ? 'radial-gradient(circle, rgba(192,38,211,0.34) 0%, rgba(139,108,232,0.22) 48%, transparent 76%)'
            : 'radial-gradient(circle, rgba(245,208,254,0.36) 0%, rgba(192,38,211,0.22) 50%, transparent 76%)',
        }}
      />

      <svg
        viewBox="0 0 460 280"
        fill="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          {/* Back frosted glass plane */}
          <linearGradient
            id={`orbiBannerPlaneBack-${variant}`}
            x1="210"
            y1="26"
            x2="395"
            y2="210"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FFFFFF" stopOpacity={isLawyer ? '0.20' : '0.32'} />
            <stop offset="0.55" stopColor="#C4B5FD" stopOpacity={isLawyer ? '0.10' : '0.18'} />
            <stop offset="1" stopColor="#C026D3" stopOpacity="0.04" />
          </linearGradient>

          {/* Front sculptural plane */}
          <linearGradient
            id={`orbiBannerPlaneFront-${variant}`}
            x1="150"
            y1="82"
            x2="335"
            y2="262"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={isLawyer ? '#E9D5FF' : '#FFFFFF'} stopOpacity={isLawyer ? '0.24' : '0.40'} />
            <stop offset="0.5" stopColor={isLawyer ? '#8B6CE8' : '#E879F9'} stopOpacity="0.14" />
            <stop offset="1" stopColor="#43076E" stopOpacity="0.04" />
          </linearGradient>

          {/* Volumetric 3D main sphere */}
          <radialGradient
            id={`orbiBannerSphereMain-${variant}`}
            cx="32%"
            cy="28%"
            r="72%"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="28%" stopColor={isLawyer ? '#E9D5FF' : '#F5D0FE'} stopOpacity="0.92" />
            <stop offset="68%" stopColor={isLawyer ? '#7E22CE' : '#9333EA'} stopOpacity="0.88" />
            <stop offset="100%" stopColor={isLawyer ? '#240442' : '#43076E'} stopOpacity="0.92" />
          </radialGradient>

          {/* Secondary matte lilac satellite sphere */}
          <radialGradient
            id={`orbiBannerSphereSmall-${variant}`}
            cx="34%"
            cy="30%"
            r="70%"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="48%" stopColor={isLawyer ? '#C4B5FD' : '#F0ABFC'} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#55087C" stopOpacity="0.9" />
          </radialGradient>

          {/* Orbital rim ring */}
          <linearGradient
            id={`orbiBannerRing-${variant}`}
            x1="120"
            y1="140"
            x2="440"
            y2="140"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FFFFFF" stopOpacity="0.10" />
            <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="0.72" stopColor="#F0ABFC" stopOpacity="0.58" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.12" />
          </linearGradient>

          {/* Soft drop shadow for main sculptural sphere */}
          <filter
            id={`orbiBannerShadow-${variant}`}
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
          >
            <feDropShadow
              dx="0"
              dy="12"
              stdDeviation="12"
              floodColor={isLawyer ? '#140226' : '#2B044F'}
              floodOpacity="0.38"
            />
          </filter>

          {/* Soft frosted facet */}
          <linearGradient
            id={`orbiBannerFacet-${variant}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="1" stopColor="#C4B5FD" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Subtle geometric glass planes providing depth layering */}
        <g transform={isLawyer ? 'rotate(-14 315 112)' : 'rotate(-18 310 112)'}>
          <rect
            x="248"
            y="42"
            width="136"
            height="136"
            rx="24"
            fill={`url(#orbiBannerPlaneBack-${variant})`}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
          />
        </g>

        <g transform={isLawyer ? 'rotate(12 248 168)' : 'rotate(-12 240 162)'}>
          <rect
            x="176"
            y="96"
            width="118"
            height="118"
            rx="20"
            fill={`url(#orbiBannerPlaneFront-${variant})`}
            stroke="rgba(255,255,255,0.26)"
            strokeWidth="1"
          />
        </g>

        {/* Back arc of main 3D orbital ellipse (passes behind sphere) */}
        <g transform={isLawyer ? 'rotate(-16 300 140)' : 'rotate(-19 300 140)'}>
          <path
            d="M 150 140 A 150 48 0 0 1 450 140"
            stroke="rgba(255,255,255,0.26)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>

        {/* Secondary tilted dashed precision ring */}
        <g transform={isLawyer ? 'rotate(20 302 142)' : 'rotate(22 302 142)'}>
          <ellipse
            cx="302"
            cy="142"
            rx="126"
            ry="38"
            stroke={isLawyer ? 'rgba(221,214,254,0.34)' : 'rgba(255,255,255,0.32)'}
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        </g>

        {/* Subtle 3D geometric octahedron/diamond accent */}
        <g transform={isLawyer ? 'translate(384 68) rotate(14)' : 'translate(386 72) rotate(18)'}>
          <polygon
            points="0,-16 14,0 0,16 -14,0"
            fill={`url(#orbiBannerFacet-${variant})`}
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="0.9"
          />
          <line x1="0" y1="-16" x2="0" y2="16" stroke="rgba(255,255,255,0.34)" strokeWidth="0.7" />
        </g>

        {/* Main volumetric 3D orbital sphere */}
        <g filter={`url(#orbiBannerShadow-${variant})`}>
          <circle
            cx="302"
            cy="140"
            r={isLawyer ? '38' : '36'}
            fill={`url(#orbiBannerSphereMain-${variant})`}
          />
          <circle
            cx="302"
            cy="140"
            r={isLawyer ? '38' : '36'}
            stroke="rgba(255,255,255,0.46)"
            strokeWidth="1"
          />
          {/* Subtle specular rim highlight */}
          <path
            d={isLawyer ? 'M 278 122 C 284 113 296 109 308 111' : 'M 279 123 C 285 114 296 110 307 112'}
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* Front arc of main 3D orbital ellipse (sweeps in front of sphere for genuine depth) */}
        <g transform={isLawyer ? 'rotate(-16 300 140)' : 'rotate(-19 300 140)'}>
          <path
            d="M 450 140 A 150 48 0 0 1 150 140"
            stroke={`url(#orbiBannerRing-${variant})`}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          {/* Foreground satellite bead */}
          <circle
            cx="214"
            cy="180"
            r="6.5"
            fill={`url(#orbiBannerSphereSmall-${variant})`}
          />
          <circle
            cx="214"
            cy="180"
            r="6.5"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="0.9"
          />
        </g>

        {/* Small matte lilac node in upper foreground */}
        <circle
          cx="188"
          cy="94"
          r="4.2"
          fill={isLawyer ? '#C4B5FD' : '#FFFFFF'}
          opacity="0.72"
        />
        <circle
          cx="392"
          cy="192"
          r="3.2"
          fill="#F5D0FE"
          opacity="0.65"
        />
      </svg>
    </div>
  );
}

/**
 * Tiny sculptural 3D corner arc & volumetric bead for summary metric tiles.
 * Remains ultra-quiet at rest and subtly shifts depth on parent hover.
 */
export function TileOrbitalAccent({
  tone = 'lilac',
}: {
  tone?: 'lilac' | 'sky' | 'mint' | 'indigo';
}) {
  const strokeColor =
    tone === 'mint'
      ? 'rgba(13, 148, 136, 0.22)'
      : tone === 'sky'
        ? 'rgba(79, 70, 229, 0.22)'
        : tone === 'indigo'
          ? 'rgba(67, 56, 202, 0.22)'
          : 'rgba(110, 18, 156, 0.22)';

  const orbTop =
    tone === 'mint'
      ? '#E6FFFA'
      : tone === 'sky'
        ? '#EEF2FF'
        : tone === 'indigo'
          ? '#E0E7FF'
          : '#F5D0FE';

  const orbBase =
    tone === 'mint'
      ? '#5EEAD4'
      : tone === 'sky'
        ? '#A5B4FC'
        : tone === 'indigo'
          ? '#8B6CE8'
          : '#C084FC';

  const gradId = `orbiTileOrb-${tone}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 76"
      fill="none"
      className="pointer-events-none select-none absolute right-0 bottom-0 w-[86px] h-[68px] opacity-75 transition-transform duration-300 ease-out group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] group-hover:opacity-95"
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor={orbTop} />
          <stop offset="100%" stopColor={orbBase} stopOpacity="0.68" />
        </radialGradient>
      </defs>
      <g transform="rotate(-18 76 62)">
        <ellipse
          cx="76"
          cy="62"
          rx="48"
          ry="20"
          stroke={strokeColor}
          strokeWidth="1.15"
        />
      </g>
      <g transform="rotate(14 78 66)">
        <ellipse
          cx="78"
          cy="66"
          rx="36"
          ry="13"
          stroke={strokeColor}
          strokeWidth="0.9"
          strokeDasharray="3 4"
        />
      </g>
      <circle cx="72" cy="54" r="9.5" fill={`url(#${gradId})`} />
      <circle cx="72" cy="54" r="9.5" stroke="rgba(255,255,255,0.72)" strokeWidth="0.8" />
      <circle cx="48" cy="48" r="2.2" fill={orbBase} opacity="0.65" />
    </svg>
  );
}

/**
 * Discreet tilted orbital halo for the lawyer live preview header card.
 */
export function ProfileHeaderOrbitalAccent() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 120"
      fill="none"
      className="pointer-events-none select-none absolute -right-6 -top-4 w-[210px] h-[108px] opacity-80"
    >
      <defs>
        <radialGradient id="orbiProfileSphere" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#E9D5FF" />
          <stop offset="100%" stopColor="#8B6CE8" stopOpacity="0.72" />
        </radialGradient>
      </defs>
      <g transform="rotate(-16 172 52)">
        <ellipse cx="172" cy="52" rx="66" ry="22" stroke="rgba(139,108,232,0.34)" strokeWidth="1.1" />
        <circle cx="232" cy="50" r="3.4" fill="#C026D3" opacity="0.62" />
      </g>
      <g transform="rotate(14 176 58)">
        <ellipse
          cx="176"
          cy="58"
          rx="48"
          ry="16"
          stroke="rgba(192,38,211,0.22)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      </g>
      <circle cx="172" cy="48" r="11" fill="url(#orbiProfileSphere)" />
      <circle cx="172" cy="48" r="11" stroke="rgba(255,255,255,0.8)" strokeWidth="0.9" />
    </svg>
  );
}
