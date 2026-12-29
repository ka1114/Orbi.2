import React from 'react';

interface OrbitTrackConfig {
  id: string;
  /** Porcentaje del contenedor de fondo para posición central */
  cx: string;
  cy: string;
  /** Semiejes en px sobre un escenario de 1120x420 */
  rx: number;
  ry: number;
  /** Rotación de la elipse en grados */
  tilt: number;
  /** Duración completa de la órbita (segundos) */
  duration: number;
  /** Retraso inicial en segundos para desfasar fases */
  phaseOffset: number;
  /** Sentido del recorrido */
  direction: 'cw' | 'ccw';
  /** Clase responsive */
  visibility: string;
  /** Contenido del satélite */
  satellite: React.ReactNode;
}

const ORBIT_SATELLITES: OrbitTrackConfig[] = [
  {
    id: 'sat-wide-primary',
    cx: '50%',
    cy: '48%',
    rx: 510,
    ry: 162,
    tilt: -8,
    duration: 46,
    phaseOffset: -6,
    direction: 'cw',
    visibility: 'hidden lg:block',
    satellite: (
      <span
        className="block w-2 h-2 rounded-full bg-[#8B6CE8]"
        style={{ boxShadow: '0 0 0 3px rgba(139, 108, 232, 0.16), 0 0 10px rgba(139, 108, 232, 0.35)' }}
      />
    ),
  },
  {
    id: 'sat-right-arc',
    cx: '74%',
    cy: '48%',
    rx: 310,
    ry: 158,
    tilt: 14,
    duration: 38,
    phaseOffset: -11,
    direction: 'ccw',
    visibility: 'hidden md:block',
    satellite: (
      <span
        className="block w-[7px] h-[7px] rounded-full bg-[#C026D3]"
        style={{ boxShadow: '0 0 0 3px rgba(192, 38, 211, 0.14), 0 0 10px rgba(192, 38, 211, 0.32)' }}
      />
    ),
  },
  {
    id: 'sat-upper-left',
    cx: '20%',
    cy: '28%',
    rx: 250,
    ry: 112,
    tilt: -16,
    duration: 32,
    phaseOffset: -3,
    direction: 'cw',
    visibility: 'hidden sm:block',
    satellite: (
      <span
        className="block w-2 h-2 rounded-full bg-white border-[1.5px] border-[#55087C]"
        style={{ boxShadow: '0 2px 6px rgba(61, 10, 92, 0.18)' }}
      />
    ),
  },
  {
    id: 'sat-lower-sweep',
    cx: '44%',
    cy: '72%',
    rx: 360,
    ry: 96,
    tilt: 4,
    duration: 54,
    phaseOffset: -20,
    direction: 'ccw',
    visibility: 'hidden lg:block',
    satellite: (
      <span
        className="block w-[6px] h-[6px] rounded-full bg-[#55087C]/75"
        style={{ boxShadow: '0 0 0 3px rgba(85, 8, 124, 0.12)' }}
      />
    ),
  },
];

/**
 * Capa decorativa orbital para la primera sección de Home.
 * Pure CSS + SVG ligero, pointer-events-none, 100% compatible con prefers-reduced-motion
 * y sin interferir con el título, buscador ni el desplegable de sugerencias.
 */
export function HomeOrbitalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="orbi-home-orbital-layer pointer-events-none select-none absolute inset-0 overflow-visible"
    >
      {/* Velo radial ultra sutil que llega exactamente a opacidad 0 antes de tocar cualquier borde */}
      <div
        className="absolute -inset-x-10 -inset-y-8 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 22% 36% at 26% 42%, rgba(139, 108, 232, 0.06) 0%, rgba(139, 108, 232, 0) 100%), radial-gradient(ellipse 22% 34% at 76% 44%, rgba(192, 38, 211, 0.045) 0%, rgba(192, 38, 211, 0) 100%), radial-gradient(ellipse 30% 28% at 50% 56%, rgba(196, 181, 253, 0.05) 0%, rgba(196, 181, 253, 0) 100%)',
        }}
      />

      {/* Líneas orbitales elípticas finas y asimétricas sin recorte rectangular */}
      <svg
        viewBox="0 0 1120 420"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
        className="hidden sm:block absolute inset-0 w-full h-full overflow-visible"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="orbi-orbit-grad-a" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B6CE8" stopOpacity="0.06" />
            <stop offset="28%" stopColor="#8B6CE8" stopOpacity="0.28" />
            <stop offset="68%" stopColor="#55087C" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C026D3" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="orbi-orbit-grad-b" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C026D3" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#8B6CE8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3D0A5C" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="orbi-orbit-grad-c" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#55087C" stopOpacity="0.16" />
            <stop offset="60%" stopColor="#A990EE" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#8B6CE8" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="orbi-orbit-fade-corner-a" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C026D3" stopOpacity="0" />
            <stop offset="35%" stopColor="#C026D3" stopOpacity="0.14" />
            <stop offset="70%" stopColor="#C026D3" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#C026D3" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="orbi-orbit-fade-corner-b" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B6CE8" stopOpacity="0" />
            <stop offset="35%" stopColor="#8B6CE8" stopOpacity="0.16" />
            <stop offset="70%" stopColor="#8B6CE8" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#8B6CE8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Órbita A: gran elipse diagonal que envuelve título, buscador y laterales */}
        <g transform="rotate(-8 560 202)">
          <ellipse
            cx="560"
            cy="202"
            rx="510"
            ry="162"
            stroke="url(#orbi-orbit-grad-a)"
            strokeWidth="1"
          />
          <ellipse
            cx="560"
            cy="202"
            rx="510"
            ry="162"
            stroke="#8B6CE8"
            strokeWidth="1.2"
            strokeOpacity="0.24"
            strokeDasharray="3 18"
            className="orbi-home-arc-flow-slow"
          />
        </g>

        {/* Órbita B: curva amplia sesgada a la derecha */}
        <g transform="rotate(14 829 202)">
          <ellipse
            cx="829"
            cy="202"
            rx="310"
            ry="158"
            stroke="url(#orbi-orbit-grad-b)"
            strokeWidth="0.9"
          />
        </g>

        {/* Órbita C: arco superior izquierdo */}
        <g transform="rotate(-16 224 118)">
          <ellipse
            cx="224"
            cy="118"
            rx="250"
            ry="112"
            stroke="url(#orbi-orbit-grad-c)"
            strokeWidth="0.9"
          />
          <ellipse
            cx="224"
            cy="118"
            rx="250"
            ry="112"
            stroke="#C026D3"
            strokeWidth="0.9"
            strokeOpacity="0.16"
            strokeDasharray="2 22"
            className="orbi-home-arc-flow-reverse"
          />
        </g>

        {/* Órbita D: curva inferior sutil que equilibra la base */}
        <g transform="rotate(4 492 302)" className="hidden lg:block">
          <ellipse
            cx="492"
            cy="302"
            rx="360"
            ry="96"
            stroke="#55087C"
            strokeOpacity="0.12"
            strokeWidth="0.85"
          />
        </g>

        {/* Pequeños arcos parciales que se desvanecen suavemente en ambos extremos */}
        <path
          d="M 88 18 C 190 48, 250 16, 332 4"
          stroke="url(#orbi-orbit-fade-corner-a)"
          strokeWidth="0.9"
        />
        <path
          d="M 790 404 C 890 364, 986 382, 1084 328"
          stroke="url(#orbi-orbit-fade-corner-b)"
          strokeWidth="0.9"
        />

        {/* Puntos estáticos diminutos para ritmo gráfico */}
        <circle cx="152" cy="72" r="2" fill="#8B6CE8" fillOpacity="0.34" />
        <circle cx="946" cy="118" r="1.8" fill="#C026D3" fillOpacity="0.30" />
        <circle cx="318" cy="36" r="1.6" fill="#55087C" fillOpacity="0.28" />
        <circle cx="1012" cy="276" r="2.2" fill="#8B6CE8" fillOpacity="0.24" />
        <circle cx="84" cy="296" r="1.7" fill="#C026D3" fillOpacity="0.24" />
        <circle cx="712" cy="48" r="1.5" fill="#8B6CE8" fillOpacity="0.32" />
      </svg>

      {/* Versión simplificada para móvil: dos curvas ligeras sin recorte */}
      <svg
        viewBox="0 0 420 260"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
        className="sm:hidden absolute inset-0 w-full h-full overflow-visible"
        style={{ overflow: 'visible' }}
      >
        <ellipse
          cx="66"
          cy="52"
          rx="116"
          ry="54"
          transform="rotate(-14 66 52)"
          stroke="#8B6CE8"
          strokeOpacity="0.2"
          strokeWidth="0.9"
        />
        <ellipse
          cx="354"
          cy="72"
          rx="108"
          ry="50"
          transform="rotate(16 354 72)"
          stroke="#C026D3"
          strokeOpacity="0.15"
          strokeWidth="0.85"
        />
        <circle cx="52" cy="94" r="2.4" fill="#8B6CE8" fillOpacity="0.38" />
        <circle cx="362" cy="36" r="2.2" fill="#C026D3" fillOpacity="0.34" />
      </svg>

      {/* Satélites en movimiento orbital real (doble eje senoidal 60fps sin deformación) */}
      {ORBIT_SATELLITES.map((orbit) => (
        <div
          key={orbit.id}
          className={`absolute ${orbit.visibility}`}
          style={{
            left: orbit.cx,
            top: orbit.cy,
            transform: `translate(-50%, -50%) rotate(${orbit.tilt}deg)`,
          }}
        >
          <div
            className="orbi-orbital-axis-x"
            style={
              {
                '--orbi-rx': `${orbit.rx}px`,
                '--orbi-dur': `${orbit.duration / 2}s`,
                '--orbi-delay-x': `${orbit.phaseOffset}s`,
              } as React.CSSProperties
            }
          >
            <div
              className="orbi-orbital-axis-y"
              style={
                {
                  '--orbi-ry': `${orbit.ry}px`,
                  '--orbi-dur': `${orbit.duration / 2}s`,
                  '--orbi-delay-y': `${
                    orbit.direction === 'cw'
                      ? orbit.phaseOffset - orbit.duration / 4
                      : orbit.phaseOffset + orbit.duration / 4
                  }s`,
                } as React.CSSProperties
              }
            >
              <div style={{ transform: `rotate(${-orbit.tilt}deg)` }}>{orbit.satellite}</div>
            </div>
          </div>
        </div>
      ))}

      {/* 1. Esquina superior izquierda: folio jurídico minimalista */}
      <div
        className="hidden sm:block absolute top-[8%] left-[2.5%] lg:left-[4%] orbi-home-drift-a"
        style={{ perspective: '700px' }}
      >
        <div
          className="w-[34px] h-[42px] rounded-[5px] bg-white/95 border border-[#DFD5F2] flex flex-col justify-center gap-[4px] px-[7px] relative"
          style={{
            transform: 'rotate(-7deg) rotateY(10deg)',
            boxShadow: '0 12px 24px -14px rgba(61, 10, 92, 0.28), 0 2px 6px rgba(61, 10, 92, 0.05)',
          }}
        >
          <span className="absolute top-0 right-0 w-[9px] h-[9px] bg-[#F3ECFC] border-l border-b border-[#DFD5F2] rounded-bl-[3px] rounded-tr-[4px]" />
          <span className="block w-[11px] h-[2px] rounded-full bg-[#C026D3]/65" />
          <span className="block w-full h-[1.5px] rounded-full bg-[#8B6CE8]/45" />
          <span className="block w-[82%] h-[1.5px] rounded-full bg-[#55087C]/25" />
          <span className="block w-[65%] h-[1.5px] rounded-full bg-[#8B6CE8]/30" />
        </div>
      </div>

      {/* 2. Sobre el título (centro-derecha): par geométrico minimalista */}
      <div className="hidden md:flex absolute top-[5%] right-[21%] lg:right-[23%] items-center gap-2 orbi-home-drift-b">
        <span className="w-[18px] h-[18px] rounded-full border border-[#8B6CE8]/35 flex items-center justify-center">
          <span className="w-[5px] h-[5px] rounded-full bg-[#C026D3]/75" />
        </span>
        <span className="w-[22px] h-[1px] bg-gradient-to-r from-[#8B6CE8]/40 to-transparent" />
      </div>

      {/* 3. Esquina superior derecha: libro académico minimalista */}
      <div
        className="hidden sm:block absolute top-[10%] right-[3%] lg:right-[4.5%] orbi-home-drift-c"
        style={{ perspective: '700px' }}
      >
        <div
          className="w-[44px] h-[34px] rounded-[6px] bg-white/95 border border-[#DFD5F2] flex items-center justify-center"
          style={{
            transform: 'rotate(8deg) rotateX(8deg) rotateY(-8deg)',
            boxShadow: '0 14px 26px -14px rgba(61, 10, 92, 0.26), 0 2px 6px rgba(61, 10, 92, 0.04)',
          }}
        >
          <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
            <path
              d="M12 3.5C10.2 2.2 7.4 1.8 3.5 2.4V14.4C7.4 13.8 10.2 14.2 12 15.5C13.8 14.2 16.6 13.8 20.5 14.4V2.4C16.6 1.8 13.8 2.2 12 3.5Z"
              stroke="#55087C"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M12 3.5V15.5" stroke="#8B6CE8" strokeOpacity="0.55" strokeWidth="1" />
            <path d="M6 6.2H9.5" stroke="#C026D3" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
            <path d="M6 9H9.5" stroke="#8B6CE8" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
            <path d="M14.5 6.2H18" stroke="#8B6CE8" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
            <path d="M14.5 9H18" stroke="#8B6CE8" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* 4. Lateral medio izquierdo: abstracción de balanza / equilibrio jurídico */}
      <div className="hidden lg:block absolute top-[43%] left-[2%] orbi-home-drift-d">
        <div
          className="w-[42px] h-[42px] rounded-full bg-white/90 border border-[#E5DDF5] flex items-center justify-center"
          style={{
            transform: 'rotate(-5deg)',
            boxShadow: '0 10px 22px -14px rgba(85, 8, 124, 0.28)',
          }}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M11 4V17" stroke="#55087C" strokeOpacity="0.62" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M5.5 7.5H16.5" stroke="#55087C" strokeOpacity="0.68" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M3.5 11.5C3.5 12.8 4.4 13.7 5.6 13.7C6.8 13.7 7.7 12.8 7.7 11.5L5.6 7.5L3.5 11.5Z" stroke="#8B6CE8" strokeWidth="1" strokeLinejoin="round" />
            <path d="M14.3 11.5C14.3 12.8 15.2 13.7 16.4 13.7C17.6 13.7 18.5 12.8 18.5 11.5L16.4 7.5L14.3 11.5Z" stroke="#C026D3" strokeOpacity="0.72" strokeWidth="1" strokeLinejoin="round" />
            <path d="M8.2 17.5H13.8" stroke="#55087C" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* 5. Lateral medio derecho: pequeño bloque editorial / índice académico */}
      <div
        className="hidden lg:block absolute top-[46%] right-[2%] orbi-home-drift-b"
        style={{ perspective: '700px' }}
      >
        <div
          className="w-[56px] h-[34px] rounded-[6px] bg-white/92 border border-[#E5DDF5] px-2.5 flex flex-col justify-center gap-[5px]"
          style={{
            transform: 'rotate(-6deg) rotateY(-10deg)',
            boxShadow: '0 12px 24px -15px rgba(61, 10, 92, 0.24)',
          }}
        >
          <div className="flex items-center gap-1.5">
            <span className="w-[5px] h-[5px] rounded-full bg-[#C026D3]/70 shrink-0" />
            <span className="block w-full h-[2px] rounded-full bg-[#55087C]/45" />
          </div>
          <span className="block w-[78%] h-[1.5px] rounded-full bg-[#8B6CE8]/35" />
        </div>
      </div>

      {/* 6. Zona intermedia izquierda del buscador: red de conexión (nodos enlazados) */}
      <div className="hidden lg:block absolute top-[67%] left-[8.5%] orbi-home-drift-c">
        <svg width="46" height="32" viewBox="0 0 46 32" fill="none">
          <path d="M7 22L23 8L39 19" stroke="#8B6CE8" strokeOpacity="0.34" strokeWidth="1" />
          <path d="M7 22L39 19" stroke="#55087C" strokeOpacity="0.16" strokeWidth="0.9" strokeDasharray="2 4" />
          <circle cx="7" cy="22" r="3.2" fill="#FFFFFF" stroke="#55087C" strokeOpacity="0.58" strokeWidth="1.2" />
          <circle cx="23" cy="8" r="3.6" fill="#F3ECFC" stroke="#8B6CE8" strokeWidth="1.2" />
          <circle cx="39" cy="19" r="2.6" fill="#C026D3" fillOpacity="0.72" />
        </svg>
      </div>

      {/* 7. Zona intermedia inferior derecha: símbolo geométrico con anillo punteado */}
      <div className="hidden md:flex absolute bottom-[18%] right-[8.5%] lg:right-[10%] w-[34px] h-[34px] items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-dashed border-[#8B6CE8]/38 orbi-home-slow-spin" />
        <span
          className="w-[10px] h-[10px] rounded-[2px] border-[1.2px] border-[#55087C]/65 bg-white"
          style={{ transform: 'rotate(45deg)' }}
        />
      </div>

      {/* 8. Esquina superior izquierda sutil para equilibrio en pantallas medianas */}
      <div className="hidden sm:block absolute top-[24%] left-[13%] orbi-home-drift-a">
        <span
          className="block w-[7px] h-[7px] rounded-[2px] bg-[#8B6CE8]/30 border border-[#8B6CE8]/45"
          style={{ transform: 'rotate(45deg)' }}
        />
      </div>
    </div>
  );
}
