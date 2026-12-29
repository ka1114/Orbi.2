import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface PriceRangeHistogramFilterProps {
  /** Precios reales (en COP, > 0) de los profesores registrados. Sin datos inventados. */
  prices: number[];
  /** Límite mínimo seleccionado por el usuario (null = sin filtro inferior). */
  minValue: number | null;
  /** Límite máximo seleccionado por el usuario (null = sin filtro superior). */
  maxValue: number | null;
  onChange: (nextMin: number | null, nextMax: number | null) => void;
  onClear: () => void;
}

/** Formatea valores enteros en pesos colombianos: ej. $20.000 COP */
export function formatCopCompact(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `$${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} COP`;
}

/** Formatea el valor máximo con "+" cuando alcanza o supera el tope real */
function formatCopMax(amount: number, isAtCeiling: boolean): string {
  const safe = Math.max(0, Math.round(amount));
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$${formatted}${isAtCeiling ? '+' : ''} COP`;
}

function parseDigits(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

interface HistogramBucket {
  start: number;
  end: number;
  count: number;
}

function computeStep(span: number): number {
  if (span >= 200000) return 5000;
  if (span >= 20000) return 1000;
  if (span >= 2000) return 100;
  return 1;
}

export function PriceRangeHistogramFilter({
  prices,
  minValue,
  maxValue,
  onChange,
  onClear,
}: PriceRangeHistogramFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingMin, setEditingMin] = useState<string | null>(null);
  const [editingMax, setEditingMax] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const validPrices = useMemo(
    () => prices.filter((p) => Number.isFinite(p) && p > 0),
    [prices],
  );

  const hasPrices = validPrices.length > 0;

  const { dataMin, dataMax, step, sliderMax, isSinglePrice } = useMemo(() => {
    if (validPrices.length === 0) {
      return {
        dataMin: 0,
        dataMax: 0,
        step: 1,
        sliderMax: 0,
        isSinglePrice: false,
      };
    }
    const min = Math.min(...validPrices);
    const max = Math.max(...validPrices);
    if (min === max) {
      return {
        dataMin: min,
        dataMax: max,
        step: 1,
        sliderMax: max,
        isSinglePrice: true,
      };
    }
    const span = max - min;
    const computedStep = computeStep(span);
    const alignedMax = min + Math.ceil(span / computedStep) * computedStep;
    return {
      dataMin: min,
      dataMax: max,
      step: computedStep,
      sliderMax: alignedMax,
      isSinglePrice: false,
    };
  }, [validPrices]);

  const effectiveMin = hasPrices ? (minValue ?? dataMin) : 0;
  const effectiveMax = hasPrices ? (maxValue ?? dataMax) : 0;

  const clampedTrackMin = hasPrices
    ? Math.max(dataMin, Math.min(effectiveMin, dataMax))
    : 0;
  const clampedTrackMax = hasPrices
    ? Math.max(clampedTrackMin, Math.min(effectiveMax, dataMax))
    : 0;

  const hasActiveFilter = minValue !== null || maxValue !== null;
  const isAtCeiling = hasPrices && (maxValue === null || maxValue >= dataMax);

  // Columnas estrictamente reales: nunca se dibujan barras para rangos vacíos
  const buckets = useMemo<HistogramBucket[]>(() => {
    if (!hasPrices) return [];
    if (isSinglePrice) {
      return [{ start: dataMin, end: dataMax, count: validPrices.length }];
    }
    const slotCount = 38;
    const width = (dataMax - dataMin) / slotCount;
    const result: HistogramBucket[] = Array.from({ length: slotCount }, (_, idx) => ({
      start: dataMin + idx * width,
      end: idx === slotCount - 1 ? dataMax : dataMin + (idx + 1) * width,
      count: 0,
    }));

    for (const price of validPrices) {
      let idx = Math.floor((price - dataMin) / width);
      if (idx < 0) idx = 0;
      if (idx >= slotCount) idx = slotCount - 1;
      result[idx].count += 1;
    }

    return result;
  }, [hasPrices, isSinglePrice, dataMin, dataMax, validPrices]);

  const maxBucketCount = useMemo(
    () => buckets.reduce((acc, b) => Math.max(acc, b.count), 0),
    [buckets],
  );

  const trackDisabled = !hasPrices || isSinglePrice;
  const span = dataMax - dataMin;
  const activeLeftPct =
    !hasPrices || isSinglePrice || span <= 0
      ? 0
      : ((clampedTrackMin - dataMin) / span) * 100;
  const activeRightPct =
    !hasPrices || isSinglePrice || span <= 0
      ? 100
      : ((clampedTrackMax - dataMin) / span) * 100;

  const handleRangeMinChange = (rawVal: string) => {
    if (trackDisabled) return;
    const parsed = Number(rawVal);
    if (!Number.isFinite(parsed)) return;
    const bounded = parsed >= sliderMax ? dataMax : Math.min(parsed, dataMax);
    const nextMin = Math.min(bounded, clampedTrackMax);
    const nextMax = maxValue;
    onChange(nextMin === dataMin && nextMax === null ? null : nextMin, nextMax);
  };

  const handleRangeMaxChange = (rawVal: string) => {
    if (trackDisabled) return;
    const parsed = Number(rawVal);
    if (!Number.isFinite(parsed)) return;
    const bounded = parsed >= sliderMax ? dataMax : Math.min(parsed, dataMax);
    const nextMax = Math.max(bounded, clampedTrackMin);
    const nextMin = minValue;
    onChange(nextMin, nextMax === dataMax && nextMin === null ? null : nextMax);
  };

  const handleMinFocus = () => {
    if (!hasPrices) return;
    setEditingMin(String(effectiveMin));
  };

  const handleMinChange = (raw: string) => {
    if (!hasPrices) return;
    const digits = raw.replace(/[^\d]/g, '');
    setEditingMin(digits);
    const parsed = parseDigits(digits);
    if (parsed === null) {
      onChange(null, maxValue);
      return;
    }
    const upperBound = maxValue ?? dataMax;
    onChange(Math.min(parsed, upperBound), maxValue);
  };

  const commitMin = () => {
    if (editingMin === null) return;
    const parsed = parseDigits(editingMin);
    setEditingMin(null);
    if (!hasPrices) return;
    if (parsed === null) {
      onChange(null, maxValue);
      return;
    }
    const upperBound = maxValue ?? dataMax;
    const nextMin = Math.min(Math.max(parsed, 0), upperBound);
    onChange(nextMin === dataMin && maxValue === null ? null : nextMin, maxValue);
  };

  const handleMaxFocus = () => {
    if (!hasPrices) return;
    setEditingMax(String(effectiveMax));
  };

  const handleMaxChange = (raw: string) => {
    if (!hasPrices) return;
    const digits = raw.replace(/[^\d]/g, '');
    setEditingMax(digits);
    const parsed = parseDigits(digits);
    if (parsed === null) {
      onChange(minValue, null);
      return;
    }
    const lowerBound = minValue ?? dataMin;
    if (parsed >= lowerBound) {
      onChange(minValue, parsed);
    }
  };

  const commitMax = () => {
    if (editingMax === null) return;
    const parsed = parseDigits(editingMax);
    setEditingMax(null);
    if (!hasPrices) return;
    if (parsed === null) {
      onChange(minValue, null);
      return;
    }
    const lowerBound = minValue ?? dataMin;
    const nextMax = Math.max(parsed, lowerBound);
    onChange(minValue, nextMax === dataMax && minValue === null ? null : nextMax);
  };

  const minThumbOnTop =
    hasPrices && !isSinglePrice && span > 0 && (clampedTrackMin - dataMin) / span > 0.85;

  const minInputDisplay = hasPrices
    ? editingMin !== null
      ? editingMin
        ? `$${editingMin.replace(/\B(?=(\d{3})+(?!\d))/g, '.')} COP`
        : ''
      : formatCopCompact(effectiveMin)
    : '';
  const maxInputDisplay = hasPrices
    ? editingMax !== null
      ? editingMax
        ? `$${editingMax.replace(/\B(?=(\d{3})+(?!\d))/g, '.')} COP`
        : ''
      : formatCopMax(effectiveMax, isAtCeiling)
    : '';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`h-11 px-4 rounded-[8px] border bg-white inline-flex items-center gap-2 text-[14px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
          hasActiveFilter || isOpen
            ? 'border-[#1F1B24] text-[#1F1B24]'
            : 'border-[#E7E4E0] text-[#1F1B24] hover:border-[#B8B3BE]'
        }`}
      >
        <span>Precio</span>
        <ChevronDown
          className={`w-4 h-4 text-[#5F5A66] transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Filtrar por precio por clase"
          className="absolute left-0 sm:left-auto sm:right-0 mt-2.5 z-40 w-[min(640px,calc(100vw-2rem))] rounded-[20px] bg-white border border-[#E5E5E5] shadow-[0_14px_40px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.06)] px-6 sm:px-8 pt-6 pb-6"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="text-[15px] font-semibold text-[#1F1B24]">
              Precio por clase
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={onClear}
                className="text-[13px] font-medium text-[#E31C5F] underline underline-offset-4 hover:opacity-80 cursor-pointer"
              >
                Limpiar precio
              </button>
            )}
          </div>

          {/* Conjunto único: histograma nacido directamente sobre la línea de 3 px */}
          <div className="px-4 sm:px-5">
            <div className="relative pt-2">
              {hasPrices && (
                <div
                  aria-hidden="true"
                  className={`flex items-end h-[88px] ${
                    isSinglePrice ? 'justify-center' : 'justify-between gap-[2px]'
                  }`}
                >
                  {buckets.map((bucket, idx) => {
                    const isInRange = isSinglePrice
                      ? bucket.start >= effectiveMin && bucket.end <= effectiveMax
                      : effectiveMin === effectiveMax
                        ? effectiveMin >= bucket.start && effectiveMin <= bucket.end
                        : bucket.end > effectiveMin && bucket.start < effectiveMax;

                    const heightPct =
                      bucket.count === 0 || maxBucketCount === 0
                        ? 0
                        : Math.max(10, Math.round((bucket.count / maxBucketCount) * 100));

                    return (
                      <div
                        key={`${bucket.start}-${idx}`}
                        className={
                          isSinglePrice
                            ? 'w-3 flex items-end h-full'
                            : 'flex-1 flex items-end h-full'
                        }
                        title={
                          bucket.count > 0
                            ? `${formatCopCompact(bucket.start)} – ${formatCopCompact(bucket.end)}: ${bucket.count}`
                            : undefined
                        }
                      >
                        {heightPct > 0 && (
                          <span
                            className={`w-full rounded-t-[3px] transition-colors duration-150 ${
                              isInRange ? 'bg-[#E31C5F]' : 'bg-[#DDDDDD]'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Línea horizontal de 3 px pegada directamente a la base de las columnas */}
              <div className="relative h-[3px] flex items-center select-none">
                <div
                  className={`w-full h-[3px] rounded-full ${
                    trackDisabled ? 'bg-[#E5E5E5]' : 'bg-[#DDDDDD]'
                  }`}
                />
                {!trackDisabled && (
                  <div
                    className="absolute top-0 h-[3px] rounded-full bg-[#E31C5F] pointer-events-none"
                    style={{
                      left: `${activeLeftPct}%`,
                      width: `${Math.max(0, activeRightPct - activeLeftPct)}%`,
                    }}
                  />
                )}

                <input
                  type="range"
                  min={dataMin}
                  max={isSinglePrice ? dataMax : sliderMax}
                  step={step}
                  value={clampedTrackMin}
                  disabled={trackDisabled}
                  aria-label="Precio mínimo por clase"
                  aria-valuetext={
                    hasPrices ? formatCopCompact(clampedTrackMin) : 'Sin precios registrados'
                  }
                  onChange={(e) => handleRangeMinChange(e.target.value)}
                  className="orbi-price-range-input"
                  style={{ zIndex: minThumbOnTop ? 4 : 3 }}
                />
                <input
                  type="range"
                  min={dataMin}
                  max={isSinglePrice ? dataMax : sliderMax}
                  step={step}
                  value={clampedTrackMax}
                  disabled={trackDisabled}
                  aria-label="Precio máximo por clase"
                  aria-valuetext={
                    hasPrices
                      ? formatCopMax(clampedTrackMax, isAtCeiling)
                      : 'Sin precios registrados'
                  }
                  onChange={(e) => handleRangeMaxChange(e.target.value)}
                  className="orbi-price-range-input"
                  style={{ zIndex: minThumbOnTop ? 3 : 4 }}
                />
              </div>
            </div>
          </div>

          {/* Etiquetas y cápsulas redondeadas: Mínimo bajo izquierda y Máximo bajo derecha */}
          <div className="mt-8 flex items-start justify-between gap-4">
            <div className="flex flex-col items-center gap-2">
              <label
                htmlFor="student-explore-min-price"
                className={`text-[13px] font-medium ${
                  hasPrices ? 'text-[#5F5A66]' : 'text-[#9A95A0]'
                }`}
              >
                Mínimo
              </label>
              <input
                id="student-explore-min-price"
                type="text"
                inputMode="numeric"
                disabled={!hasPrices}
                value={minInputDisplay}
                placeholder="—"
                onFocus={handleMinFocus}
                onChange={(e) => handleMinChange(e.target.value)}
                onBlur={commitMin}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur();
                  }
                }}
                className="min-w-[144px] max-w-[180px] h-12 px-5 rounded-full border border-[#D4D4D4] bg-white text-center text-[14px] font-medium text-[#1F1B24] tabular-nums placeholder:text-[#9A95A0] focus:outline-none focus:border-[#E31C5F] disabled:bg-[#F5F5F5] disabled:text-[#9A95A0] disabled:cursor-not-allowed transition-colors"
              />
            </div>

            <div className="flex flex-col items-center gap-2">
              <label
                htmlFor="student-explore-max-price"
                className={`text-[13px] font-medium ${
                  hasPrices ? 'text-[#5F5A66]' : 'text-[#9A95A0]'
                }`}
              >
                Máximo
              </label>
              <input
                id="student-explore-max-price"
                type="text"
                inputMode="numeric"
                disabled={!hasPrices}
                value={maxInputDisplay}
                placeholder="—"
                onFocus={handleMaxFocus}
                onChange={(e) => handleMaxChange(e.target.value)}
                onBlur={commitMax}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur();
                  }
                }}
                className="min-w-[144px] max-w-[180px] h-12 px-5 rounded-full border border-[#D4D4D4] bg-white text-center text-[14px] font-medium text-[#1F1B24] tabular-nums placeholder:text-[#9A95A0] focus:outline-none focus:border-[#E31C5F] disabled:bg-[#F5F5F5] disabled:text-[#9A95A0] disabled:cursor-not-allowed transition-colors"
              />
            </div>
          </div>

          {!hasPrices && (
            <p className="mt-4 text-center text-[13px] text-[#5F5A66]">
              Aún no hay precios registrados.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
