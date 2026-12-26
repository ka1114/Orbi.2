import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass } from 'lucide-react';

export interface OrbiOrbitTopic {
  label: string;
  group: 'Área jurídica' | 'Formato';
  route: string;
}

interface OrbiTopicsOrbitProps {
  topics: OrbiOrbitTopic[];
  onNavigate: (route: string) => void;
}

interface RingSpec {
  id: 'outer' | 'mid' | 'inner';
  rx: number;
  ry: number;
  rotDeg: number;
  periodSec: number;
  dir: 1 | -1;
  offsetRad: number;
  stroke: string;
  strokeWidth: number;
  dasharray?: string;
  dotColor: string;
  dotSpeedOffset: number;
  labels: string[];
}

const STAGE_W = 1224;
const STAGE_H = 540;
const CX = STAGE_W / 2;
const CY = STAGE_H / 2;

const RING_SPECS: RingSpec[] = [
  {
    id: 'outer',
    rx: 504,
    ry: 236,
    rotDeg: -1.0,
    periodSec: 78,
    dir: 1,
    offsetRad: 0.12,
    stroke: 'rgba(139, 108, 232, 0.24)',
    strokeWidth: 1,
    dasharray: '3 6',
    dotColor: '#8B6CE8',
    dotSpeedOffset: 0.48,
    labels: [
      'Derecho Constitucional',
      'Derecho Comercial',
      'Derecho Administrativo',
      'Solicitud de documentos',
      'Talleres y seminarios',
      'Mentorías prácticas',
    ],
  },
  {
    id: 'mid',
    rx: 282,
    ry: 132,
    rotDeg: 1.2,
    periodSec: 52,
    dir: -1,
    offsetRad: 0.65,
    stroke: 'rgba(192, 38, 211, 0.20)',
    strokeWidth: 1,
    dotColor: '#C026D3',
    dotSpeedOffset: 1.72,
    labels: [
      'Derecho Laboral',
      'Clases individuales',
      'Asesorías jurídicas',
      'Círculos de estudio',
    ],
  },
  {
    id: 'inner',
    rx: 90,
    ry: 44,
    rotDeg: -1.5,
    periodSec: 36,
    dir: 1,
    offsetRad: 0.25,
    stroke: 'rgba(139, 108, 232, 0.28)',
    strokeWidth: 1,
    dasharray: '2 5',
    dotColor: '#A78BFA',
    dotSpeedOffset: 2.35,
    labels: ['Derecho Civil', 'Derecho Penal'],
  },
];

function computeEllipsePoint(
  rx: number,
  ry: number,
  rotDeg: number,
  angle: number,
  wobbleY = 0,
): { x: number; y: number } {
  const rad = (rotDeg * Math.PI) / 180;
  const cosR = Math.cos(rad);
  const sinR = Math.sin(rad);
  const lx = rx * Math.cos(angle);
  const ly = ry * Math.sin(angle) + wobbleY;
  return {
    x: lx * cosR - ly * sinR,
    y: lx * sinR + ly * cosR,
  };
}

interface PlacedItem {
  topic: OrbiOrbitTopic;
  ringIdx: number;
  slotIdx: number;
  slotCount: number;
  phaseKey: number;
}

export function OrbiTopicsOrbit({ topics, onNavigate }: OrbiTopicsOrbitProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dotRefs = useRef<Array<SVGCircleElement | null>>([]);
  const compactRefs = useRef<Array<HTMLDivElement | null>>([]);

  const ringAnglesRef = useRef<number[]>(RING_SPECS.map((r) => r.offsetRad));
  const compactAnglesRef = useRef<number[]>(topics.map((_, i) => i * 1.15));
  const pausedRingRef = useRef<number | null>(null);
  const pausedCompactIdxRef = useRef<number | null>(null);
  const hoveredLabelRef = useRef<string | null>(null);
  const elapsedRef = useRef<number>(0);

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [containerWidth, setContainerWidth] = useState<number>(1224);

  const isDesktopOrbit = containerWidth >= 1024;
  const isTablet = containerWidth >= 640 && containerWidth < 1024;
  const stageScale = isDesktopOrbit ? Math.min(1, containerWidth / STAGE_W) : 1;

  // Mapear exactamente los 12 temas a las 3 órbitas sin omitir ninguno
  const placedItems = useMemo<PlacedItem[]>(() => {
    const byLabel = new Map(topics.map((t) => [t.label, t]));
    const assigned = new Set<string>();
    const list: PlacedItem[] = [];
    let keyCounter = 0;

    RING_SPECS.forEach((ring, ringIdx) => {
      const matched = ring.labels
        .map((label) => byLabel.get(label))
        .filter((t): t is OrbiOrbitTopic => Boolean(t));

      matched.forEach((topic, slotIdx) => {
        assigned.add(topic.label);
        list.push({
          topic,
          ringIdx,
          slotIdx,
          slotCount: matched.length,
          phaseKey: keyCounter++,
        });
      });
    });

    // Respaldo por si se añade alguna categoría nueva en el futuro
    topics.forEach((topic) => {
      if (!assigned.has(topic.label)) {
        const ringIdx = 0;
        list.push({
          topic,
          ringIdx,
          slotIdx: list.filter((x) => x.ringIdx === ringIdx).length,
          slotCount: list.filter((x) => x.ringIdx === ringIdx).length + 1,
          phaseKey: keyCounter++,
        });
      }
    });

    return list;
  }, [topics]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const update = () => {
      setContainerWidth(el.clientWidth || window.innerWidth);
    };
    update();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Posicionar y animar las órbitas en escritorio (60fps, pausa suave por anillo)
  useEffect(() => {
    if (!isDesktopOrbit) return;

    const applyDesktopPositions = (t: number) => {
      placedItems.forEach((item, idx) => {
        const node = itemRefs.current[idx];
        if (!node) return;

        const ring = RING_SPECS[item.ringIdx];
        const angle =
          ringAnglesRef.current[item.ringIdx] +
          (item.slotIdx * Math.PI * 2) / item.slotCount;
        const wobble = reducedMotion ? 0 : 2 * Math.sin(t * 0.5 + item.phaseKey * 1.9);
        const { x, y } = computeEllipsePoint(ring.rx, ring.ry, ring.rotDeg, angle, wobble);

        // Profundidad tridimensional sutil: frente ligeramente más grande y nítido
        const depth = (Math.sin(angle) + 1) / 2;
        const scale = 0.94 + depth * 0.07;
        const opacity = 0.9 + depth * 0.1;

        node.style.transform = `translate3d(${(CX + x).toFixed(2)}px, ${(CY + y).toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`;
        node.style.opacity = hoveredLabelRef.current === item.topic.label ? '1' : opacity.toFixed(3);
        node.style.zIndex =
          hoveredLabelRef.current === item.topic.label
            ? '50'
            : String(Math.round(10 + depth * 20));
      });

      RING_SPECS.forEach((ring, rIdx) => {
        const dot = dotRefs.current[rIdx];
        if (!dot) return;
        const dotAngle = ringAnglesRef.current[rIdx] * 1.2 + ring.dotSpeedOffset;
        const { x, y } = computeEllipsePoint(ring.rx, ring.ry, ring.rotDeg, dotAngle);
        dot.setAttribute('cx', (CX + x).toFixed(2));
        dot.setAttribute('cy', (CY + y).toFixed(2));
      });
    };

    applyDesktopPositions(elapsedRef.current);
    if (reducedMotion) return;

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsedRef.current += dt;

      RING_SPECS.forEach((ring, rIdx) => {
        if (pausedRingRef.current === rIdx) return;
        const angularVel = (Math.PI * 2) / ring.periodSec;
        ringAnglesRef.current[rIdx] += ring.dir * angularVel * dt;
      });

      applyDesktopPositions(elapsedRef.current);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isDesktopOrbit, placedItems, reducedMotion]);

  // Micro-órbitas suaves y legibles en tablet y móvil (sin superposiciones)
  useEffect(() => {
    if (isDesktopOrbit) return;

    const resetCompact = () => {
      topics.forEach((_, idx) => {
        const node = compactRefs.current[idx];
        if (node) {
          node.style.transform = 'translate3d(0px, 0px, 0)';
        }
      });
    };

    if (reducedMotion) {
      resetCompact();
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    const rxBase = isTablet ? 7 : 4.5;
    const ryBase = isTablet ? 5 : 3;

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      topics.forEach((_, idx) => {
        const node = compactRefs.current[idx];
        if (!node) return;
        if (pausedCompactIdxRef.current !== idx) {
          const dir = idx % 2 === 0 ? 1 : -1;
          const period = 14 + (idx % 5) * 3.2;
          compactAnglesRef.current[idx] += dir * ((Math.PI * 2) / period) * dt;
        }
        const a = compactAnglesRef.current[idx];
        const amp = 0.78 + (idx % 3) * 0.16;
        const ox = rxBase * amp * Math.cos(a);
        const oy = ryBase * amp * Math.sin(a);
        node.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0)`;
      });

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isDesktopOrbit, isTablet, reducedMotion, topics]);

  return (
    <div ref={wrapperRef} className="relative w-full">
      {isDesktopOrbit ? (
        <div
          className="relative mx-auto flex items-center justify-center"
          style={{ height: `${Math.round(STAGE_H * stageScale)}px` }}
        >
          <div
            className="relative shrink-0"
            style={{
              width: `${STAGE_W}px`,
              height: `${STAGE_H}px`,
              transform: stageScale < 1 ? `scale(${stageScale})` : undefined,
              transformOrigin: 'center center',
            }}
          >
            {/* Trazos orbitales sutiles en lila y morado claro */}
            <svg
              viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
              className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              {RING_SPECS.map((ring) => (
                <ellipse
                  key={ring.id}
                  cx={CX}
                  cy={CY}
                  rx={ring.rx}
                  ry={ring.ry}
                  transform={`rotate(${ring.rotDeg} ${CX} ${CY})`}
                  stroke={ring.stroke}
                  strokeWidth={ring.strokeWidth}
                  strokeDasharray={ring.dasharray}
                />
              ))}

              {/* Micro-nodos orbitales que acompañan cada trayectoria */}
              {RING_SPECS.map((ring, idx) => (
                <circle
                  key={`dot-${ring.id}`}
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  r="3"
                  fill={ring.dotColor}
                  opacity="0.48"
                />
              ))}
            </svg>

            {/* Núcleo orbital minimalista */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
              aria-hidden="true"
            >
              <span
                className="w-24 h-24 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(139,108,232,0.16) 0%, rgba(192,38,211,0.06) 45%, transparent 74%)',
                }}
              />
              <span className="absolute w-7 h-7 rounded-full border border-[#E6DDF5] bg-white/80" />
              <span className="absolute w-2 h-2 rounded-full bg-[#8B6CE8]" />
            </div>

            {/* Recuadros orbitando con el estilo exacto de ORBI */}
            {placedItems.map((item, idx) => {
              const isHovered = hoveredKey === item.topic.label;
              return (
                <div
                  key={item.topic.label}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className="absolute left-0 top-0 will-change-transform"
                  style={isHovered ? { zIndex: 50 } : undefined}
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(item.topic.route)}
                    onMouseEnter={() => {
                      pausedRingRef.current = item.ringIdx;
                      hoveredLabelRef.current = item.topic.label;
                      setHoveredKey(item.topic.label);
                    }}
                    onMouseLeave={() => {
                      if (pausedRingRef.current === item.ringIdx) {
                        pausedRingRef.current = null;
                      }
                      if (hoveredLabelRef.current === item.topic.label) {
                        hoveredLabelRef.current = null;
                      }
                      setHoveredKey((prev) => (prev === item.topic.label ? null : prev));
                    }}
                    onFocus={() => {
                      pausedRingRef.current = item.ringIdx;
                      hoveredLabelRef.current = item.topic.label;
                      setHoveredKey(item.topic.label);
                    }}
                    onBlur={() => {
                      if (pausedRingRef.current === item.ringIdx) {
                        pausedRingRef.current = null;
                      }
                      if (hoveredLabelRef.current === item.topic.label) {
                        hoveredLabelRef.current = null;
                      }
                      setHoveredKey((prev) => (prev === item.topic.label ? null : prev));
                    }}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-[13.5px] font-medium whitespace-nowrap text-[#1A0B2E] bg-white hover:bg-[#F3ECFC] border border-[#E6DDF5] hover:border-[#8B6CE8] rounded-[4px] cursor-pointer transition-[transform,background-color,border-color,box-shadow] duration-200 ease-out shadow-[0_6px_18px_-12px_rgba(85,8,124,0.22)] hover:shadow-[0_10px_24px_-12px_rgba(85,8,124,0.3)] ${
                      isHovered ? 'scale-[1.06]' : 'scale-100'
                    }`}
                  >
                    <Compass
                      className={`w-3.5 h-3.5 shrink-0 ${
                        item.topic.group === 'Área jurídica' ? 'text-[#8B6CE8]' : 'text-[#C026D3]'
                      }`}
                    />
                    {item.topic.label}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Tablet y móvil: anillos orbitales sutiles + micro-órbitas suaves y legibles */
        <div className="relative py-6 px-2 sm:px-4 max-w-2xl mx-auto">
          <svg
            viewBox="0 0 600 260"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <ellipse
              cx="300"
              cy="130"
              rx="275"
              ry="108"
              transform="rotate(-3 300 130)"
              stroke="rgba(139, 108, 232, 0.22)"
              strokeWidth="1"
              strokeDasharray="3 6"
            />
            <ellipse
              cx="300"
              cy="130"
              rx="195"
              ry="76"
              transform="rotate(3 300 130)"
              stroke="rgba(192, 38, 211, 0.18)"
              strokeWidth="1"
            />
          </svg>

          <div className="relative flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
            {topics.map((topic, idx) => {
              const isHovered = hoveredKey === topic.label;
              return (
                <div
                  key={topic.label}
                  ref={(el) => {
                    compactRefs.current[idx] = el;
                  }}
                  className="will-change-transform"
                  style={isHovered ? { zIndex: 20 } : undefined}
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(topic.route)}
                    onMouseEnter={() => {
                      pausedCompactIdxRef.current = idx;
                      setHoveredKey(topic.label);
                    }}
                    onMouseLeave={() => {
                      if (pausedCompactIdxRef.current === idx) {
                        pausedCompactIdxRef.current = null;
                      }
                      setHoveredKey((prev) => (prev === topic.label ? null : prev));
                    }}
                    onFocus={() => {
                      pausedCompactIdxRef.current = idx;
                      setHoveredKey(topic.label);
                    }}
                    onBlur={() => {
                      if (pausedCompactIdxRef.current === idx) {
                        pausedCompactIdxRef.current = null;
                      }
                      setHoveredKey((prev) => (prev === topic.label ? null : prev));
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-[13px] sm:text-[13.5px] font-medium whitespace-nowrap text-[#1A0B2E] bg-white hover:bg-[#F3ECFC] border border-[#E6DDF5] hover:border-[#8B6CE8] rounded-[4px] cursor-pointer transition-[transform,background-color,border-color,box-shadow] duration-200 ease-out shadow-[0_6px_18px_-12px_rgba(85,8,124,0.2)] ${
                      isHovered ? 'scale-[1.05]' : 'scale-100'
                    }`}
                  >
                    <Compass
                      className={`w-3.5 h-3.5 shrink-0 ${
                        topic.group === 'Área jurídica' ? 'text-[#8B6CE8]' : 'text-[#C026D3]'
                      }`}
                    />
                    {topic.label}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
