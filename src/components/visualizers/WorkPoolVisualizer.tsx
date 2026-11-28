import { motion } from 'motion/react';
import { WorkPoolParams } from '../../types/math';
import { computeWorkPool, formatNum } from '../../utils/mathEngine';

interface WorkPoolVisualizerProps {
  params: WorkPoolParams;
  progress: number;
}

export function WorkPoolVisualizer({ params, progress }: WorkPoolVisualizerProps) {
  const computed = computeWorkPool(params);
  const { totalTime, neverFills } = computed;

  const currentTime = progress * totalTime;
  const rA = 1 / params.rateA;
  const rB = params.isBDrain ? -1 / params.rateB : 1 / params.rateB;
  const rC = params.rateC > 0 ? (params.isCDrain ? -1 / params.rateC : 1 / params.rateC) : 0;

  const activeB = currentTime >= params.delayB;
  const dtB = Math.max(0, currentTime - params.delayB);

  const contribA = Math.min(1, currentTime * rA);
  const contribB = activeB ? dtB * rB : 0;
  const contribC = activeB ? dtB * rC : 0;
  const netFill = Math.max(0, Math.min(1, contribA + contribB + contribC));

  const unitTime = params.subtype === 'pool' ? 'saat' : 'gün';
  const unitVol = params.subtype === 'pool' ? 'litr' : 'hissə';

  if (params.subtype === 'workers') {
    const totalTiles = 60;
    const filledTilesA = Math.round(Math.max(0, Math.min(totalTiles, contribA * totalTiles)));
    const filledTilesB = Math.round(
      Math.max(0, Math.min(totalTiles - filledTilesA, Math.max(0, contribB) * totalTiles))
    );
    const filledTilesC = Math.round(
      Math.max(
        0,
        Math.min(totalTiles - filledTilesA - filledTilesB, Math.max(0, contribC) * totalTiles)
      )
    );

    return (
      <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
        {/* Top Live Readout Strip */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Keçən vaxt</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {formatNum(currentTime, 2)} {unitTime}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Görülən iş</div>
            <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
              {formatNum(netFill * 100, 1)}%
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Tamamlanan həcm</div>
            <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
              {formatNum(netFill * params.capacity, 1)} / {params.capacity} {unitVol}
            </div>
          </div>
        </div>

        {/* Workers Grid Stage */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex-1 flex flex-col justify-center gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-sky-600 inline-block" />
                <span>1-ci işçi ({formatNum(Math.max(0, contribA) * 100, 1)}%)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-emerald-600 inline-block" />
                <span>
                  2-ci işçi ({formatNum(Math.max(0, contribB) * 100, 1)}%)
                  {!activeB && params.delayB > 0 ? ' — Gözləyir' : ''}
                </span>
              </span>
              {params.rateC > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" />
                  <span>3-cü işçi ({formatNum(Math.max(0, contribC) * 100, 1)}%)</span>
                </span>
              )}
            </div>
            <span className="font-mono text-slate-500 tabular-nums">
              60 blok = 100% iş
            </span>
          </div>

          <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
            {Array.from({ length: totalTiles }).map((_, i) => {
              let tileColor = 'bg-slate-100 border-slate-200';
              if (i < filledTilesA) {
                tileColor = 'bg-sky-600 border-sky-700';
              } else if (i < filledTilesA + filledTilesB) {
                tileColor = 'bg-emerald-600 border-emerald-700';
              } else if (i < filledTilesA + filledTilesB + filledTilesC) {
                tileColor = 'bg-amber-500 border-amber-600';
              }
              return (
                <motion.div
                  key={i}
                  initial={false}
                  animate={{ scale: i < filledTilesA + filledTilesB + filledTilesC ? 1 : 0.96 }}
                  transition={{ duration: 0.15 }}
                  className={`h-7 sm:h-9 rounded border ${tileColor} transition-colors duration-150`}
                />
              );
            })}
          </div>

          {/* Worker Pace Comparison Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">1-ci işçi sürəti</span>
                <span className="font-mono text-sky-700 tabular-nums">
                  1/{params.rateA} iş/{unitTime}
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-600 rounded-full"
                  style={{ width: `${Math.min(100, (1 / params.rateA) * 300)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">
                  2-ci işçi sürəti {!activeB ? `(t ≥ ${params.delayB} sonra)` : ''}
                </span>
                <span className="font-mono text-emerald-700 tabular-nums">
                  1/{params.rateB} iş/{unitTime}
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-opacity ${
                    activeB ? 'bg-emerald-600 opacity-100' : 'bg-slate-400 opacity-50'
                  }`}
                  style={{ width: `${Math.min(100, (1 / params.rateB) * 300)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // POOL VISUALIZATION
  const tankTop = 76;
  const tankBottom = 266;
  const tankHeight = tankBottom - tankTop;
  const waterHeight = netFill * tankHeight;
  const waterY = tankBottom - waterHeight;

  const isStreamA = progress > 0 && netFill < 0.999;
  const isStreamB = activeB && progress > 0 && (!neverFills ? netFill < 0.999 : true);
  const isStreamC = params.rateC > 0 && activeB && progress > 0 && (!neverFills ? netFill < 0.999 : true);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
      {/* Live Numeric Counters */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Keçən vaxt</div>
          <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatNum(currentTime, 2)} saat
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Hovuz doluluğu</div>
          <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
            {formatNum(netFill * 100, 1)}%
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Su həcmi</div>
          <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatNum(netFill * params.capacity, 0)} / {params.capacity} L
          </div>
        </div>
      </div>

      {/* SVG Pool Stage */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex-1 flex items-center justify-center">
        <svg
          viewBox="0 0 600 320"
          className="w-full h-auto max-h-[340px]"
          role="img"
          aria-label="Hovuz dolma və boşalma simulyasiyası"
        >
          <defs>
            <clipPath id="tank-clip">
              <rect x="165" y={tankTop} width="270" height={tankHeight} rx="6" />
            </clipPath>
            <linearGradient id="water-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          {/* Pipe A (Top Left - Always Filling) */}
          <path
            d="M 40 38 L 210 38 L 210 72"
            fill="none"
            stroke="#0284C7"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="34" y="26" width="108" height="24" rx="5" fill="#E0F2FE" stroke="#7DD3FC" />
          <text x="88" y="42" textAnchor="middle" className="fill-sky-900 text-[11px] font-semibold">
            Kran A (+1/{params.rateA})
          </text>
          {isStreamA && (
            <motion.line
              x1="210"
              y1="72"
              x2="210"
              y2={Math.max(tankTop + 8, waterY)}
              stroke="#0EA5E9"
              strokeWidth="6"
              strokeDasharray="8 6"
              animate={{ strokeDashoffset: [0, -28] }}
              transition={{ repeat: Infinity, duration: 0.55, ease: 'linear' }}
            />
          )}

          {/* Pipe B (Fill top right OR Drain bottom right) */}
          {!params.isBDrain ? (
            <>
              <path
                d="M 560 38 L 390 38 L 390 72"
                fill="none"
                stroke={activeB ? '#059669' : '#94A3B8'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="456"
                y="26"
                width="110"
                height="24"
                rx="5"
                fill={activeB ? '#D1FAE5' : '#F1F5F9'}
                stroke={activeB ? '#6EE7B7' : '#CBD5E1'}
              />
              <text
                x="511"
                y="42"
                textAnchor="middle"
                className="fill-slate-900 text-[11px] font-semibold"
              >
                Kran B (+1/{params.rateB})
              </text>
              {isStreamB && (
                <motion.line
                  x1="390"
                  y1="72"
                  x2="390"
                  y2={Math.max(tankTop + 8, waterY)}
                  stroke="#10B981"
                  strokeWidth="6"
                  strokeDasharray="8 6"
                  animate={{ strokeDashoffset: [0, -28] }}
                  transition={{ repeat: Infinity, duration: 0.65, ease: 'linear' }}
                />
              )}
            </>
          ) : (
            <>
              <path
                d="M 435 250 L 555 250 L 555 290"
                fill="none"
                stroke={activeB ? '#DC2626' : '#94A3B8'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="456"
                y="214"
                width="124"
                height="24"
                rx="5"
                fill="#FEE2E2"
                stroke="#FCA5A5"
              />
              <text
                x="518"
                y="230"
                textAnchor="middle"
                className="fill-red-900 text-[11px] font-semibold"
              >
                Boşaldan B (−1/{params.rateB})
              </text>
              {isStreamB && netFill > 0.01 && (
                <motion.line
                  x1="555"
                  y1="255"
                  x2="555"
                  y2="308"
                  stroke="#EF4444"
                  strokeWidth="6"
                  strokeDasharray="7 6"
                  animate={{ strokeDashoffset: [0, -26] }}
                  transition={{ repeat: Infinity, duration: 0.55, ease: 'linear' }}
                />
              )}
            </>
          )}

          {/* Optional Pipe C */}
          {params.rateC > 0 &&
            (!params.isCDrain ? (
              <>
                <path
                  d="M 300 18 L 300 72"
                  fill="none"
                  stroke={activeB ? '#D97706' : '#94A3B8'}
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <rect
                  x="244"
                  y="6"
                  width="112"
                  height="22"
                  rx="5"
                  fill="#FEF3C7"
                  stroke="#FCD34D"
                />
                <text
                  x="300"
                  y="21"
                  textAnchor="middle"
                  className="fill-amber-900 text-[11px] font-semibold"
                >
                  Kran C (+1/{params.rateC})
                </text>
                {isStreamC && (
                  <motion.line
                    x1="300"
                    y1="72"
                    x2="300"
                    y2={Math.max(tankTop + 8, waterY)}
                    stroke="#F59E0B"
                    strokeWidth="5"
                    strokeDasharray="7 5"
                    animate={{ strokeDashoffset: [0, -24] }}
                    transition={{ repeat: Infinity, duration: 0.6, ease: 'linear' }}
                  />
                )}
              </>
            ) : (
              <>
                <path
                  d="M 165 250 L 45 250 L 45 290"
                  fill="none"
                  stroke={activeB ? '#DC2626' : '#94A3B8'}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="20"
                  y="214"
                  width="124"
                  height="24"
                  rx="5"
                  fill="#FEE2E2"
                  stroke="#FCA5A5"
                />
                <text
                  x="82"
                  y="230"
                  textAnchor="middle"
                  className="fill-red-900 text-[11px] font-semibold"
                >
                  Boşaldan C (−1/{params.rateC})
                </text>
                {isStreamC && netFill > 0.01 && (
                  <motion.line
                    x1="45"
                    y1="255"
                    x2="45"
                    y2="308"
                    stroke="#EF4444"
                    strokeWidth="6"
                    strokeDasharray="7 6"
                    animate={{ strokeDashoffset: [0, -26] }}
                    transition={{ repeat: Infinity, duration: 0.6, ease: 'linear' }}
                  />
                )}
              </>
            ))}

          {/* Tank Backdrop & Water */}
          <rect
            x="165"
            y={tankTop}
            width="270"
            height={tankHeight}
            rx="6"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="2.5"
          />

          <g clipPath="url(#tank-clip)">
            <rect
              x="165"
              y={waterY}
              width="270"
              height={waterHeight + 10}
              fill="url(#water-grad)"
            />
            {waterHeight > 2 && (
              <line
                x1="165"
                y1={waterY}
                x2="435"
                y2={waterY}
                stroke="#0284C7"
                strokeWidth="2.5"
              />
            )}
          </g>

          {/* Tank Level Gauge Ticks */}
          {[0.25, 0.5, 0.75, 1].map((mark) => {
            const y = tankBottom - mark * tankHeight;
            return (
              <g key={mark}>
                <line
                  x1="165"
                  y1={y}
                  x2="177"
                  y2={y}
                  stroke="#64748B"
                  strokeWidth="1.5"
                />
                <text
                  x="157"
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {mark * 100}%
                </text>
              </g>
            );
          })}

          {/* Center Tank Readout */}
          <rect
            x="240"
            y="150"
            width="120"
            height="42"
            rx="8"
            fill="rgba(255,255,255,0.9)"
            stroke="#CBD5E1"
          />
          <text
            x="300"
            y="169"
            textAnchor="middle"
            className="fill-slate-900 text-sm font-mono font-bold tabular-nums"
          >
            {formatNum(netFill * 100, 1)}%
          </text>
          <text
            x="300"
            y="184"
            textAnchor="middle"
            className="fill-slate-600 text-[10px] font-mono tabular-nums"
          >
            {formatNum(netFill * params.capacity, 0)} litr
          </text>

          {/* Bottom Summary Caption */}
          <text
            x="300"
            y="300"
            textAnchor="middle"
            className="fill-slate-600 text-xs font-mono tabular-nums"
          >
            Net axın sürəti: {formatNum(computed.rateCombined, 4)} hovuz/saat
          </text>
        </svg>
      </div>
    </div>
  );
}
