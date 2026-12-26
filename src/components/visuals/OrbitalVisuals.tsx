import React, { useEffect, useState } from 'react';

function buildEllipsePath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  reverse = false,
): string {
  const sweep = reverse ? 0 : 1;
  return `M ${cx + rx} ${cy} A ${rx} ${ry} 0 1 ${sweep} ${cx - rx} ${cy} A ${rx} ${ry} 0 1 ${sweep} ${cx + rx} ${cy} Z`;
}

function getEllipsePoint(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + rx * Math.cos(rad),
    y: cy + ry * Math.sin(rad),
  };
}

function getMotionBegin(angleDeg: number, durationSec: number, reverse = false): string {
  const normalized = ((angleDeg % 360) + 360) % 360;
  const fraction = reverse ? ((360 - normalized) % 360) / 360 : normalized / 360;
  return `-${(fraction * durationSec).toFixed(2)}s`;
}

interface OrbitPlaneConfig {
  id: string;
  rx: number;
  ry: number;
  tiltDeg: number;
  durationSec: number;
  reverse: boolean;
  startAngleDeg: number;
  strokeWidth: number;
  strokeGradStart: string;
  strokeGradMid: string;
  strokeGradEnd: string;
  trailColor: string;
  dotColor: string;
  dotHighlight: string;
  dotGlow: string;
  dotRadius: number;
  planeClass: string;
  dashClass: string;
}

const CX = 340;
const CY = 180;

const HERO_ORBIT_PLANES: OrbitPlaneConfig[] = [
  {
    id: 'outer',
    rx: 320,
    ry: 104,
    tiltDeg: 4,
    durationSec: 34,
    reverse: false,
    startAngleDeg: 80,
    strokeWidth: 1.25,
    strokeGradStart: 'rgba(255, 255, 255, 0.78)',
    strokeGradMid: 'rgba(216, 180, 254, 0.42)',
    strokeGradEnd: 'rgba(245, 208, 254, 0.74)',
    trailColor: 'rgba(255, 255, 255, 0.88)',
    dotColor: '#FFFFFF',
    dotHighlight: '#FFFFFF',
    dotGlow: 'rgba(255, 255, 255, 0.55)',
    dotRadius: 6.2,
    planeClass: 'orbi-plane-3',
    dashClass: 'orbi-dash-outer',
  },
  {
    id: 'middle',
    rx: 266,
    ry: 80,
    tiltDeg: -5.5,
    durationSec: 25,
    reverse: true,
    startAngleDeg: -60,
    strokeWidth: 1.15,
    strokeGradStart: 'rgba(196, 181, 253, 0.62)',
    strokeGradMid: 'rgba(232, 121, 249, 0.44)',
    strokeGradEnd: 'rgba(237, 233, 254, 0.68)',
    trailColor: 'rgba(240, 171, 252, 0.82)',
    dotColor: '#FF8F3F',
    dotHighlight: '#FFE4C7',
    dotGlow: 'rgba(255, 143, 63, 0.52)',
    dotRadius: 6.4,
    planeClass: 'orbi-plane-2',
    dashClass: 'orbi-dash-middle',
  },
  {
    id: 'inner',
    rx: 198,
    ry: 58,
    tiltDeg: -16.5,
    durationSec: 19,
    reverse: false,
    startAngleDeg: 102,
    strokeWidth: 1.1,
    strokeGradStart: 'rgba(167, 139, 250, 0.55)',
    strokeGradMid: 'rgba(240, 171, 252, 0.58)',
    strokeGradEnd: 'rgba(221, 214, 254, 0.48)',
    trailColor: 'rgba(226, 198, 250, 0.78)',
    dotColor: '#DFBDFB',
    dotHighlight: '#FAF5FF',
    dotGlow: 'rgba(223, 189, 251, 0.5)',
    dotRadius: 5.5,
    planeClass: 'orbi-plane-1',
    dashClass: 'orbi-dash-inner',
  },
];

/**
 * Sistema orbital 3D animado para el hero principal de ORBI,
 * fiel a la composición de referencia con el logotipo oficial en el centro.
 */
export function OrbitalHeroScene({ className = '' }: { className?: string }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <div
      className={`relative w-full max-w-[680px] aspect-[680/360] mx-auto select-none ${className}`}
      role="img"
      aria-label="Sistema orbital animado con el logotipo oficial de ORBI en el centro"
    >
      {/* Halo ambiental sutil que aporta profundidad detrás del sistema */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[56%] h-[68%] rounded-full blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(192,38,211,0.34) 0%, rgba(139,108,232,0.20) 48%, transparent 76%)',
        }}
        aria-hidden="true"
      />

      {/* Planos orbitales independientes en perspectiva 3D */}
      {HERO_ORBIT_PLANES.map((orbit) => {
        const pathD = buildEllipsePath(CX, CY, orbit.rx, orbit.ry, orbit.reverse);
        const staticPoint = getEllipsePoint(CX, CY, orbit.rx, orbit.ry, orbit.startAngleDeg);
        const beginOffset = getMotionBegin(orbit.startAngleDeg, orbit.durationSec, orbit.reverse);
        const gradId = `orbi-hero-stroke-${orbit.id}`;
        const dotGradId = `orbi-hero-dot-${orbit.id}`;
        const glowId = `orbi-hero-glow-${orbit.id}`;
        const pathId = `orbi-hero-path-${orbit.id}`;

        return (
          <div key={orbit.id} className={`pointer-events-none absolute inset-0 ${orbit.planeClass}`}>
            <svg
              viewBox="0 0 680 360"
              className="w-full h-full overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={orbit.strokeGradStart} />
                  <stop offset="50%" stopColor={orbit.strokeGradMid} />
                  <stop offset="100%" stopColor={orbit.strokeGradEnd} />
                </linearGradient>

                <radialGradient id={dotGradId} cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor={orbit.dotHighlight} />
                  <stop offset="55%" stopColor={orbit.dotColor} />
                  <stop offset="100%" stopColor={orbit.dotColor} />
                </radialGradient>

                <filter id={glowId} x="-120%" y="-120%" width="340%" height="340%">
                  <feGaussianBlur stdDeviation="2.4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <g transform={`rotate(${orbit.tiltDeg} ${CX} ${CY})`}>
                {/* Trazo fino principal de la elipse */}
                <path
                  id={pathId}
                  d={pathD}
                  stroke={`url(#${gradId})`}
                  strokeWidth={orbit.strokeWidth}
                  vectorEffect="non-scaling-stroke"
                />

                {/* Estela luminosa sutil que recorre la órbita continuamente */}
                <path
                  d={pathD}
                  pathLength={100}
                  stroke={orbit.trailColor}
                  strokeWidth={orbit.strokeWidth + 0.35}
                  strokeLinecap="round"
                  strokeDasharray="12 88"
                  strokeOpacity="0.65"
                  vectorEffect="non-scaling-stroke"
                  className={orbit.dashClass}
                />

                {/* Satélite orbital animado (o fijo en la posición de referencia si hay movimiento reducido) */}
                {reducedMotion ? (
                  <g>
                    <circle
                      cx={staticPoint.x}
                      cy={staticPoint.y}
                      r={orbit.dotRadius + 3.5}
                      fill={orbit.dotGlow}
                      opacity="0.45"
                    />
                    <circle
                      cx={staticPoint.x}
                      cy={staticPoint.y}
                      r={orbit.dotRadius}
                      fill={`url(#${dotGradId})`}
                      filter={`url(#${glowId})`}
                    />
                  </g>
                ) : (
                  <g>
                    <circle
                      r={orbit.dotRadius + 3.8}
                      fill={orbit.dotGlow}
                      opacity="0.42"
                    />
                    <circle
                      r={orbit.dotRadius}
                      fill={`url(#${dotGradId})`}
                      filter={`url(#${glowId})`}
                    />
                    <animateMotion
                      dur={`${orbit.durationSec}s`}
                      begin={beginOffset}
                      repeatCount="indefinite"
                      rotate="none"
                    >
                      <mpath href={`#${pathId}`} />
                    </animateMotion>
                  </g>
                )}
              </g>
            </svg>
          </div>
        );
      })}

      {/* Núcleo circular central estable con el logotipo oficial de ORBI */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[15%] aspect-square rounded-full flex items-center justify-center border border-white/15"
        style={{
          background:
            'radial-gradient(circle at 38% 32%, #4C0B7C 0%, #3A0763 58%, #2B044F 100%)',
          boxShadow:
            '0 14px 36px -10px rgba(18, 2, 34, 0.72), 0 0 28px rgba(139, 108, 232, 0.24)',
        }}
      >
        <img
          src="/assets/orbi-logo-white.png"
          alt="ORBI"
          referrerPolicy="no-referrer"
          className="w-[72%] h-auto object-contain select-none"
        />
      </div>
    </div>
  );
}

/**
 * Aros orbitales suaves para conectar visualmente fotografías en composiciones en capas.
 */
export function OrbitalAccentRings({
  tone = 'light',
  className = '',
}: {
  tone?: 'light' | 'dark';
  className?: string;
}) {
  const strokePrimary = tone === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(139,108,232,0.32)';
  const strokeSecondary = tone === 'dark' ? 'rgba(240,171,252,0.28)' : 'rgba(192,38,211,0.22)';
  const dotColor = tone === 'dark' ? '#F0ABFC' : '#8B6CE8';

  return (
    <svg
      viewBox="0 0 360 360"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <g transform="rotate(-18 180 180)">
        <ellipse cx="180" cy="180" rx="164" ry="62" stroke={strokePrimary} strokeWidth="1.2" />
        <circle cx="342" cy="176" r="5" fill={dotColor} />
      </g>
      <g transform="rotate(24 180 180)">
        <ellipse
          cx="180"
          cy="180"
          rx="148"
          ry="52"
          stroke={strokeSecondary}
          strokeWidth="1"
          strokeDasharray="4 5"
        />
        <circle cx="38" cy="196" r="4" fill="#C026D3" />
      </g>
    </svg>
  );
}

/**
 * Ilustración geométrica abstracta 3D para estados vacíos honestos.
 */
export function OrbitalEmptyVisual({ variant = 'default' }: { variant?: 'default' | 'pillar' | 'prism' }) {
  return (
    <div className="relative w-24 h-20 mx-auto flex items-center justify-center select-none" aria-hidden="true">
      <div
        className="absolute inset-2 rounded-full blur-xl opacity-45"
        style={{
          background:
            variant === 'prism'
              ? 'radial-gradient(circle, rgba(192,38,211,0.28), rgba(139,108,232,0.16), transparent)'
              : 'radial-gradient(circle, rgba(139,108,232,0.32), rgba(192,38,211,0.14), transparent)',
        }}
      />
      <svg viewBox="0 0 110 86" className="relative w-full h-full" fill="none">
        <defs>
          <radialGradient id="emptyOrbGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="45%" stopColor="#8B6CE8" />
            <stop offset="100%" stopColor="#43076E" />
          </radialGradient>
        </defs>
        <g transform="rotate(-14 55 43)">
          <ellipse cx="55" cy="43" rx="44" ry="15" stroke="#D5C6EC" strokeWidth="1.2" />
          <circle cx="96" cy="40" r="3.5" fill="#C026D3" />
        </g>
        <g transform="rotate(18 55 43)">
          <ellipse
            cx="55"
            cy="43"
            rx="38"
            ry="13"
            stroke="#C4B5FD"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <circle cx="20" cy="47" r="2.8" fill="#8B6CE8" />
        </g>
        <circle cx="55" cy="43" r="14" fill="url(#emptyOrbGrad)" />
        <circle cx="55" cy="43" r="14" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
        <path
          d="M47 36C50 33 54 32 58 33"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Pieza visual abstracta para secciones institucionales.
 */
export function OrbitalPillarArtwork({ index }: { index: 1 | 2 | 3 }) {
  return (
    <div
      className="relative h-44 w-full overflow-hidden border border-[#E6DDF5] rounded-md mb-6 flex items-center justify-center"
      style={{
        background:
          index === 1
            ? 'linear-gradient(135deg, #2B044F 0%, #55087C 65%, #7A18A3 100%)'
            : index === 2
              ? 'linear-gradient(135deg, #3B0764 0%, #6D1298 58%, #A21CAF 100%)'
              : 'linear-gradient(135deg, #240342 0%, #4E0772 55%, #8B6CE8 100%)',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 176" className="w-full h-full" fill="none">
        <defs>
          <radialGradient id={`pillarOrb-${index}`} cx="34%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FAE8FF" />
            <stop offset="38%" stopColor={index === 2 ? '#E879F9' : '#A78BFA'} />
            <stop offset="85%" stopColor="#43076E" />
            <stop offset="100%" stopColor="#1E0336" />
          </radialGradient>
        </defs>

        <line x1="0" y1="88" x2="320" y2="88" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1="160" y1="0" x2="160" y2="176" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

        {index === 1 && (
          <>
            <g transform="rotate(-16 160 88)">
              <ellipse cx="160" cy="88" rx="108" ry="34" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
              <circle cx="266" cy="88" r="5" fill="#F0ABFC" />
            </g>
            <ellipse cx="160" cy="88" rx="68" ry="68" stroke="rgba(255,255,255,0.14)" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="160" cy="88" r="28" fill={`url(#pillarOrb-${index})`} />
            <rect x="148" y="76" width="24" height="24" rx="2" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" transform="rotate(45 160 88)" />
          </>
        )}

        {index === 2 && (
          <>
            <g transform="rotate(18 160 88)">
              <ellipse cx="160" cy="88" rx="112" ry="36" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />
              <circle cx="52" cy="96" r="5.5" fill="#C4B5FD" />
            </g>
            <g transform="rotate(-24 160 88)">
              <ellipse cx="160" cy="88" rx="92" ry="26" stroke="rgba(240,171,252,0.35)" strokeWidth="1" strokeDasharray="4 4" />
            </g>
            <circle cx="160" cy="88" r="26" fill={`url(#pillarOrb-${index})`} />
            <circle cx="160" cy="88" r="42" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          </>
        )}

        {index === 3 && (
          <>
            <ellipse cx="160" cy="88" rx="116" ry="42" stroke="rgba(255,255,255,0.26)" strokeWidth="1.2" />
            <circle cx="128" cy="88" r="20" fill={`url(#pillarOrb-${index})`} />
            <circle cx="192" cy="88" r="20" fill={`url(#pillarOrb-${index})`} opacity="0.88" />
            <circle cx="160" cy="64" r="10" fill="#F0ABFC" opacity="0.9" />
            <circle cx="160" cy="112" r="7" fill="#C4B5FD" opacity="0.85" />
          </>
        )}
      </svg>
    </div>
  );
}
