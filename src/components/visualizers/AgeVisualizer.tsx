import { AgeParams } from '../../types/math';
import { formatNum } from '../../utils/mathEngine';

interface AgeVisualizerProps {
  params: AgeParams;
  progress: number;
}

export function AgeVisualizer({ params, progress }: AgeVisualizerProps) {
  // Smoothly interpolate time shift from 0 -> params.shiftYears (start moving after progress > 0.15)
  const shiftProgress = Math.max(0, Math.min(1, (progress - 0.12) / 0.78));
  const currentDelta = params.shiftYears * shiftProgress;

  const curA = Math.max(0, params.ageA + currentDelta);
  const curB = Math.max(0, params.ageB + currentDelta);
  const curC = params.ageC > 0 ? Math.max(0, params.ageC + currentDelta) : 0;

  const ageDiff = Math.abs(curA - curB);
  const ratio = curB > 0 ? curA / curB : 0;
  const maxAge = Math.max(
    65,
    params.ageA + Math.max(0, params.shiftYears) + 8,
    params.ageB + Math.max(0, params.shiftYears) + 8
  );

  // SVG bar coordinate scale
  const barStartX = 120;
  const barMaxWidth = 420;
  const toWidth = (age: number) => Math.max(0, (age / maxAge) * barMaxWidth);

  const wBaseA = toWidth(params.ageA);
  const wCurA = toWidth(curA);
  const wBaseB = toWidth(params.ageB);
  const wCurB = toWidth(curB);
  const wBaseC = toWidth(params.ageC);
  const wCurC = toWidth(curC);

  const bracketLeftX = barStartX + Math.min(wCurA, wCurB);
  const bracketRightX = barStartX + Math.max(wCurA, wCurB);
  const bracketMidX = (bracketLeftX + bracketRightX) / 2;

  const shiftText =
    Math.abs(currentDelta) < 0.05
      ? 'İndi (0 il)'
      : currentDelta > 0
      ? `+${formatNum(currentDelta, 1)} il sonra`
      : `${formatNum(Math.abs(currentDelta), 1)} il əvvəl`;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
      {/* Live Readout Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Zaman mövqeyi</div>
          <div className="font-mono text-base sm:text-lg font-semibold text-sky-700 tabular-nums">
            {shiftText}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Yaş fərqi (Sabit)</div>
          <div className="font-mono text-base sm:text-lg font-semibold text-emerald-700 tabular-nums">
            {formatNum(ageDiff, 1)} il
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">
            {params.ageC > 0 ? 'Yaşlar cəmi' : 'Nisbət (A / B)'}
          </div>
          <div className="font-mono text-base sm:text-lg font-semibold text-slate-900 tabular-nums">
            {params.ageC > 0
              ? `${formatNum(curA + curB + curC, 1)} yaş`
              : `${formatNum(ratio, 2)} dəfə`}
          </div>
        </div>
      </div>

      {/* Age Timeline & Locked Difference Bracket SVG */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1 flex items-center justify-center">
        <svg viewBox="0 0 600 290" className="w-full h-auto max-h-[320px]">
          {/* Timeline Header Axis */}
          <line x1="120" y1="36" x2="540" y2="36" stroke="#CBD5E1" strokeWidth="2" />
          {[0, 20, 40, 60].map((tick) => {
            if (tick > maxAge) return null;
            const x = barStartX + toWidth(tick);
            return (
              <g key={tick}>
                <line x1={x} y1="30" x2={x} y2="245" stroke="#F1F5F9" strokeWidth="1" />
                <line x1={x} y1="30" x2={x} y2="42" stroke="#64748B" strokeWidth="1.5" />
                <text
                  x={x}
                  y="22"
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {tick} yaş
                </text>
              </g>
            );
          })}

          {/* Person A Bar */}
          <text
            x="108"
            y="88"
            textAnchor="end"
            className="fill-slate-800 text-xs font-semibold"
          >
            {params.personAName}
          </text>
          <rect
            x={barStartX}
            y="68"
            width={Math.min(wBaseA, wCurA)}
            height="30"
            rx="5"
            fill="#0284C7"
          />
          {currentDelta > 0 && (
            <rect
              x={barStartX + wBaseA}
              y="68"
              width={Math.max(0, wCurA - wBaseA)}
              height="30"
              rx="4"
              fill="#10B981"
            />
          )}
          {currentDelta < 0 && (
            <rect
              x={barStartX + wCurA}
              y="68"
              width={Math.max(0, wBaseA - wCurA)}
              height="30"
              rx="4"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeDasharray="4 3"
            />
          )}
          <text
            x={barStartX + wCurA + 8}
            y="88"
            className="fill-slate-900 text-xs font-mono font-bold tabular-nums"
          >
            {formatNum(curA, 1)}
          </text>

          {/* Person B Bar */}
          <text
            x="108"
            y="148"
            textAnchor="end"
            className="fill-slate-800 text-xs font-semibold"
          >
            {params.personBName}
          </text>
          <rect
            x={barStartX}
            y="128"
            width={Math.min(wBaseB, wCurB)}
            height="30"
            rx="5"
            fill="#0F172A"
          />
          {currentDelta > 0 && (
            <rect
              x={barStartX + wBaseB}
              y="128"
              width={Math.max(0, wCurB - wBaseB)}
              height="30"
              rx="4"
              fill="#10B981"
            />
          )}
          {currentDelta < 0 && (
            <rect
              x={barStartX + wCurB}
              y="128"
              width={Math.max(0, wBaseB - wCurB)}
              height="30"
              rx="4"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeDasharray="4 3"
            />
          )}
          <text
            x={barStartX + wCurB + 8}
            y="148"
            className="fill-slate-900 text-xs font-mono font-bold tabular-nums"
          >
            {formatNum(curB, 1)}
          </text>

          {/* Constant Age Difference Caliper Bracket between A & B */}
          {bracketRightX - bracketLeftX > 4 && (
            <g>
              <line
                x1={bracketLeftX}
                y1="164"
                x2={bracketLeftX}
                y2="188"
                stroke="#059669"
                strokeWidth="2"
              />
              <line
                x1={bracketRightX}
                y1="102"
                x2={bracketRightX}
                y2="188"
                stroke="#059669"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <line
                x1={bracketLeftX}
                y1="184"
                x2={bracketRightX}
                y2="184"
                stroke="#059669"
                strokeWidth="2.5"
              />
              <rect
                x={bracketMidX - 62}
                y="192"
                width="124"
                height="22"
                rx="4"
                fill="#ECFDF5"
                stroke="#A7F3D0"
              />
              <text
                x={bracketMidX}
                y="207"
                textAnchor="middle"
                className="fill-emerald-800 text-[11px] font-mono font-semibold tabular-nums"
              >
                Sabit fərq: {formatNum(ageDiff, 1)} il
              </text>
            </g>
          )}

          {/* Optional Person C Bar */}
          {params.ageC > 0 && (
            <g transform="translate(0, 82)">
              <text
                x="108"
                y="158"
                textAnchor="end"
                className="fill-slate-800 text-xs font-semibold"
              >
                {params.personCName || '3-cü şəxs'}
              </text>
              <rect
                x={barStartX}
                y="138"
                width={Math.min(wBaseC, wCurC)}
                height="28"
                rx="5"
                fill="#D97706"
              />
              {currentDelta > 0 && (
                <rect
                  x={barStartX + wBaseC}
                  y="138"
                  width={Math.max(0, wCurC - wBaseC)}
                  height="28"
                  rx="4"
                  fill="#10B981"
                />
              )}
              <text
                x={barStartX + wCurC + 8}
                y="157"
                className="fill-slate-900 text-xs font-mono font-bold tabular-nums"
              >
                {formatNum(curC, 1)}
              </text>
            </g>
          )}

          {/* Legend */}
          <g transform="translate(120, 265)">
            <rect x="0" y="-10" width="12" height="12" rx="2" fill="#0284C7" />
            <text x="18" y="0" className="fill-slate-600 text-[11px]">
              Hazırkı yaş
            </text>
            <rect x="115" y="-10" width="12" height="12" rx="2" fill="#10B981" />
            <text x="133" y="0" className="fill-slate-600 text-[11px]">
              Əlavə olunan illər (+Δt)
            </text>
            <rect
              x="285"
              y="-10"
              width="12"
              height="12"
              rx="2"
              fill="#FEF3C7"
              stroke="#D97706"
            />
            <text x="303" y="0" className="fill-slate-600 text-[11px]">
              Keçmişə çıxılan illər (−Δt)
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
