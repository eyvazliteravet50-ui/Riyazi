import { motion } from 'motion/react';
import { PercentageParams } from '../../types/math';
import { formatNum } from '../../utils/mathEngine';

interface PercentageVisualizerProps {
  params: PercentageParams;
  progress: number;
}

export function PercentageVisualizer({ params, progress }: PercentageVisualizerProps) {
  if (params.mode === 'sequential') {
    const after1 = params.initialValue * (1 + params.pct1 / 100);
    const after2 = after1 * (1 + params.pct2 / 100);

    // Phase 1: 0..0.33 (show 100%), Phase 2: 0.33..0.67 (move to after1), Phase 3: 0.67..1.0 (move to after2)
    let currentValue = params.initialValue;
    let stageTitle = 'İlkin Baza (100%)';
    if (progress > 0.33 && progress <= 0.67) {
      const t = (progress - 0.33) / 0.34;
      currentValue = params.initialValue + (after1 - params.initialValue) * t;
      stageTitle = `1-ci Dəyişmə (${params.pct1 >= 0 ? '+' : ''}${params.pct1}%)`;
    } else if (progress > 0.67) {
      const t = (progress - 0.67) / 0.33;
      currentValue = after1 + (after2 - after1) * t;
      stageTitle = `2-ci Dəyişmə (${params.pct2 >= 0 ? '+' : ''}${params.pct2}%)`;
    }

    const currentPctOfInitial = (currentValue / params.initialValue) * 100;
    const maxScale = Math.max(params.initialValue, after1, after2) * 1.1;
    const widthInitial = (params.initialValue / maxScale) * 100;
    const widthAfter1 = (after1 / maxScale) * 100;
    const widthCurrent = (currentValue / maxScale) * 100;

    return (
      <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Aktiv mərhələ</div>
            <div className="font-display text-sm sm:text-base font-semibold text-slate-900 truncate">
              {stageTitle}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Cari qiymət</div>
            <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
              {formatNum(currentValue, 2)}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">İlkinə nisbətən</div>
            <div
              className={`font-mono text-lg font-semibold tabular-nums ${
                currentPctOfInitial >= 100 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {formatNum(currentPctOfInitial, 1)}%
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1 flex flex-col justify-center gap-6">
          {/* Bar 0: Initial 100% Reference */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">0. İlkin baza (100%)</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {formatNum(params.initialValue)}
              </span>
            </div>
            <div className="h-8 bg-slate-100 rounded-lg relative overflow-hidden border border-slate-200">
              <div
                className="h-full bg-slate-300 transition-all"
                style={{ width: `${widthInitial}%` }}
              />
            </div>
          </div>

          {/* Bar 1: After 1st Percentage */}
          <div className={progress >= 0.33 ? 'opacity-100' : 'opacity-40 transition-opacity'}>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">
                1. Birinci dəyişmədən sonra ({params.pct1 >= 0 ? '+' : ''}
                {params.pct1}%)
              </span>
              <span className="font-mono text-sky-700 font-semibold tabular-nums">
                {formatNum(after1, 2)} ({formatNum(100 + params.pct1, 1)}%)
              </span>
            </div>
            <div className="h-8 bg-slate-100 rounded-lg relative overflow-hidden border border-slate-200">
              <div
                className="h-full bg-sky-600 transition-all duration-200"
                style={{
                  width: `${
                    progress <= 0.33
                      ? widthInitial
                      : progress <= 0.67
                      ? widthCurrent
                      : widthAfter1
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Bar 2: Final after 2nd Percentage */}
          <div className={progress >= 0.67 ? 'opacity-100' : 'opacity-40 transition-opacity'}>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">
                2. Yeni bazaya {params.pct2 >= 0 ? '+' : ''}
                {params.pct2}% tətbiqi (Yekun)
              </span>
              <span className="font-mono text-emerald-700 font-semibold tabular-nums">
                {formatNum(progress >= 0.67 ? currentValue : after1, 2)} (
                {formatNum(
                  progress >= 0.67 ? currentPctOfInitial : 100 + params.pct1,
                  1
                )}
                %)
              </span>
            </div>
            <div className="h-10 bg-slate-100 rounded-lg relative overflow-hidden border border-slate-200">
              <div
                className={`h-full transition-colors ${
                  after2 >= params.initialValue ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
                style={{
                  width: `${progress >= 0.67 ? widthCurrent : widthAfter1}%`,
                }}
              />
              {/* 100% dotted benchmark */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 border-r-2 border-dashed border-slate-800/70"
                style={{ left: `${widthInitial}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 flex justify-between">
              <span>Qırıq xətt = ilkin 100% sərhədi</span>
              <span className="font-mono tabular-nums">
                Fərq: {after2 - params.initialValue >= 0 ? '+' : ''}
                {formatNum(after2 - params.initialValue, 2)} (
                {after2 >= params.initialValue ? '+' : ''}
                {formatNum(((after2 - params.initialValue) / params.initialValue) * 100, 2)}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (params.mode === 'mixture') {
    const s1 = (params.mass1 * params.conc1) / 100;
    const s2 = (params.mass2 * params.conc2) / 100;
    const totalM = params.mass1 + params.mass2;
    const totalS = s1 + s2;
    const finalConc = totalM > 0 ? (totalS / totalM) * 100 : 0;

    const pourProgress = Math.max(0, Math.min(1, (progress - 0.2) / 0.65));
    const currentMixMass = totalM * pourProgress;
    const currentMixSolute = totalS * pourProgress;
    const maxBeakerMass = Math.max(totalM, 100);

    const h1 = (params.mass1 / maxBeakerMass) * 120;
    const h2 = (params.mass2 / maxBeakerMass) * 120;
    const hMix = (currentMixMass / maxBeakerMass) * 140;

    return (
      <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Ümumi qarışıq</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {formatNum(currentMixMass, 0)} / {totalM} q
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Saf maddə cəmi</div>
            <div className="font-mono text-lg font-semibold text-amber-700 tabular-nums">
              {formatNum(currentMixSolute, 1)} / {formatNum(totalS, 1)} q
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Yekun qatılıq</div>
            <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
              {formatNum(finalConc, 2)}%
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1 flex items-center justify-center">
          <svg viewBox="0 0 600 280" className="w-full h-auto max-h-[300px]">
            {/* Beaker 1 */}
            <g transform="translate(55, 45)">
              <rect
                x="0"
                y="0"
                width="105"
                height="135"
                rx="6"
                fill="#F8FAFC"
                stroke="#94A3B8"
                strokeWidth="2"
              />
              <rect
                x="2"
                y={133 - h1 * (1 - pourProgress * 0.85)}
                width="101"
                height={h1 * (1 - pourProgress * 0.85)}
                fill="#BAE6FD"
              />
              <rect
                x="2"
                y={133 - (h1 * (params.conc1 / 100)) * (1 - pourProgress * 0.85)}
                width="101"
                height={(h1 * (params.conc1 / 100)) * (1 - pourProgress * 0.85)}
                fill="#F59E0B"
                opacity="0.85"
              />
              <text x="52" y="-12" textAnchor="middle" className="fill-slate-800 text-xs font-semibold">
                1-ci Qab ({params.conc1}%)
              </text>
              <text x="52" y="154" textAnchor="middle" className="fill-slate-600 text-[11px] font-mono">
                {params.mass1} q ({formatNum(s1, 1)} q duz)
              </text>
            </g>

            {/* Beaker 2 */}
            <g transform="translate(205, 45)">
              <rect
                x="0"
                y="0"
                width="105"
                height="135"
                rx="6"
                fill="#F8FAFC"
                stroke="#94A3B8"
                strokeWidth="2"
              />
              <rect
                x="2"
                y={133 - h2 * (1 - pourProgress * 0.85)}
                width="101"
                height={h2 * (1 - pourProgress * 0.85)}
                fill="#BAE6FD"
              />
              <rect
                x="2"
                y={133 - (h2 * (params.conc2 / 100)) * (1 - pourProgress * 0.85)}
                width="101"
                height={(h2 * (params.conc2 / 100)) * (1 - pourProgress * 0.85)}
                fill="#F59E0B"
                opacity="0.85"
              />
              <text x="52" y="-12" textAnchor="middle" className="fill-slate-800 text-xs font-semibold">
                2-ci Qab ({params.conc2}%)
              </text>
              <text x="52" y="154" textAnchor="middle" className="fill-slate-600 text-[11px] font-mono">
                {params.mass2} q ({formatNum(s2, 1)} q duz)
              </text>
            </g>

            {/* Pour Arrow */}
            <path
              d="M 328 112 L 378 112"
              stroke="#0284C7"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            <polygon points="376,105 390,112 376,119" fill="#0284C7" />

            {/* Final Mixed Beaker */}
            <g transform="translate(410, 28)">
              <rect
                x="0"
                y="0"
                width="140"
                height="152"
                rx="8"
                fill="#F8FAFC"
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <rect
                x="2"
                y={150 - hMix}
                width="136"
                height={hMix}
                fill="#7DD3FC"
              />
              <rect
                x="2"
                y={150 - hMix * (finalConc / 100)}
                width="136"
                height={hMix * (finalConc / 100)}
                fill="#D97706"
                opacity="0.9"
              />
              <text x="70" y="-10" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                Yekun Qarışıq
              </text>
              <text x="70" y="75" textAnchor="middle" className="fill-slate-900 text-base font-mono font-bold">
                {pourProgress > 0.1 ? `${formatNum(finalConc, 1)}%` : '0%'}
              </text>
              <text x="70" y="172" textAnchor="middle" className="fill-slate-700 text-[11px] font-mono">
                {formatNum(currentMixMass, 0)} q ({formatNum(currentMixSolute, 1)} q duz)
              </text>
            </g>

            {/* Legend */}
            <g transform="translate(55, 240)">
              <rect x="0" y="0" width="12" height="12" rx="2" fill="#F59E0B" />
              <text x="18" y="10" className="fill-slate-600 text-xs">
                Saf maddə (duz)
              </text>
              <rect x="150" y="0" width="12" height="12" rx="2" fill="#7DD3FC" />
              <text x="168" y="10" className="fill-slate-600 text-xs">
                Su / Həlledici
              </text>
            </g>
          </svg>
        </div>
      </div>
    );
  }

  // REVERSE PERCENTAGE MODE
  const remainPct = Math.max(1, 100 + params.pct1);
  const initialFound = params.finalValue / (remainPct / 100);
  const revealFactor = Math.max(0, Math.min(1, (progress - 0.35) / 0.55));

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Verilən son qiymət</div>
          <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
            {formatNum(params.finalValue, 2)} AZN
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Uyğun faiz payı</div>
          <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {remainPct}%
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">İlkin 100% qiymət</div>
          <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
            {revealFactor > 0.1 ? `${formatNum(initialFound, 2)} AZN` : 'Hesablanır...'}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 flex-1 flex flex-col justify-center gap-6">
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-700 mb-2">
            <span>Tam 100% Qiymət Blokunun Bərpası</span>
            <span className="font-mono tabular-nums">
              1% = {formatNum(params.finalValue / remainPct, 2)} AZN
            </span>
          </div>

          <div className="h-14 w-full bg-slate-100 rounded-xl border border-slate-200 flex overflow-hidden">
            <div
              className="h-full bg-sky-600 text-white flex flex-col items-center justify-center px-2 transition-all"
              style={{ width: `${Math.min(100, remainPct)}%` }}
            >
              <span className="font-mono text-xs sm:text-sm font-bold tabular-nums">
                {remainPct}% = {formatNum(params.finalValue)} AZN
              </span>
            </div>
            {params.pct1 < 0 && (
              <motion.div
                initial={false}
                animate={{ opacity: 0.25 + revealFactor * 0.75 }}
                className="h-full bg-amber-100 border-l border-dashed border-amber-500 text-amber-900 flex flex-col items-center justify-center px-2"
                style={{ width: `${Math.abs(params.pct1)}%` }}
              >
                <span className="font-mono text-xs font-semibold tabular-nums">
                  {Math.abs(params.pct1)}%
                </span>
                <span className="text-[10px] font-mono tabular-nums">
                  +{formatNum(initialFound - params.finalValue, 1)} AZN
                </span>
              </motion.div>
            )}
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Bərpa edilmiş 100% dəyər</div>
            <div className="text-sm text-slate-700 mt-0.5">
              ({params.finalValue} ÷ {remainPct}) × 100
            </div>
          </div>
          <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {formatNum(params.finalValue + (initialFound - params.finalValue) * revealFactor, 2)} AZN
          </div>
        </div>
      </div>
    </div>
  );
}
