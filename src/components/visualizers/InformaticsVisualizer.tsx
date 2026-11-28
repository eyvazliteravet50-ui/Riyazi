import { InformaticsDbRow, InformaticsParams } from '../../types/math';
import { computeInformatics, DB_SAMPLE_ROWS } from '../../utils/mathEngine';

interface InformaticsVisualizerProps {
  params: InformaticsParams;
  progress: number;
}

function evaluateRow(row: InformaticsDbRow, p: InformaticsParams) {
  const cond1 = row.score >= p.minScore;
  const cityMatches = p.cityFilter === 'Hamısı' ? true : row.city === p.cityFilter;
  const cond2 = p.negateCity ? !cityMatches : cityMatches;
  const cond3 = row.age <= p.maxAge;
  const rightCond = p.cityFilter === 'Hamısı' ? cond3 : cond2 && cond3;
  const passed = p.logicOp === 'AND' ? cond1 && rightCond : cond1 || rightCond;
  return { cond1, rightCond, passed };
}

export function InformaticsVisualizer({ params, progress }: InformaticsVisualizerProps) {
  const computed = computeInformatics(params);

  if (params.mode === 'db-table') {
    const totalRows = DB_SAMPLE_ROWS.length;
    const scannedCount = Math.min(
      totalRows,
      Math.max(0, Math.floor(progress * (totalRows + 0.4)))
    );
    const activeRowIdx =
      progress > 0.02 && progress < 0.98
        ? Math.min(totalRows - 1, Math.floor(progress * totalRows))
        : -1;

    const matchedRows = DB_SAMPLE_ROWS.slice(0, scannedCount).filter(
      (r) => evaluateRow(r, params).passed
    ).length;

    const rightLabel =
      params.cityFilter === 'Hamısı'
        ? `Yaş ≤ ${params.maxAge}`
        : `${params.negateCity ? 'DEYİL ' : ''}Şəhər="${params.cityFilter}" VƏ Yaş≤${params.maxAge}`;

    return (
      <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
        {/* Live Telemetry */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Yoxlanılan sətir</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {scannedCount} / {totalRows}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Məntiqi bağlayıcı</div>
            <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
              {params.logicOp === 'AND' ? 'VƏ (AND)' : 'VƏ YA (OR)'}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Seçilən yazılar</div>
            <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
              {matchedRows} nəfər
            </div>
          </div>
        </div>

        {/* Animated Database Query Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex-1 flex flex-col">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-slate-800 font-semibold">
              SELECT * WHERE (Bal ≥ {params.minScore}) {params.logicOp === 'AND' ? 'AND' : 'OR'} ({rightLabel})
            </span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-slate-600 text-xs">
                  <th className="py-2.5 px-3 font-medium">ID</th>
                  <th className="py-2.5 px-3 font-medium">Ad</th>
                  <th className="py-2.5 px-3 font-medium">Şəhər</th>
                  <th className="py-2.5 px-3 font-medium">Yaş</th>
                  <th className="py-2.5 px-3 font-medium">Bal</th>
                  <th className="py-2.5 px-3 font-medium">Şərt 1</th>
                  <th className="py-2.5 px-3 font-medium">Şərt 2</th>
                  <th className="py-2.5 px-3 font-medium">Nəticə</th>
                </tr>
              </thead>
              <tbody>
                {DB_SAMPLE_ROWS.map((row, idx) => {
                  const isScanned = idx < scannedCount;
                  const isScanning = idx === activeRowIdx;
                  const { cond1, rightCond, passed } = evaluateRow(row, params);

                  return (
                    <tr
                      key={row.id}
                      className={`border-b border-slate-100 transition-colors duration-150 ${
                        isScanning
                          ? 'bg-sky-50'
                          : isScanned
                          ? passed
                            ? 'bg-emerald-50/50'
                            : 'bg-white text-slate-400'
                          : 'bg-white opacity-60'
                      }`}
                    >
                      <td className="py-2 px-3 font-mono tabular-nums text-xs">{row.id}</td>
                      <td className="py-2 px-3 font-medium text-slate-900">{row.name}</td>
                      <td className="py-2 px-3">{row.city}</td>
                      <td className="py-2 px-3 font-mono tabular-nums">{row.age}</td>
                      <td className="py-2 px-3 font-mono tabular-nums font-semibold">{row.score}</td>
                      <td className="py-2 px-3 font-mono text-xs">
                        {isScanned || isScanning ? (
                          <span className={cond1 ? 'text-emerald-700 font-semibold' : 'text-red-600'}>
                            {cond1 ? 'Doğru' : 'Yalan'}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2 px-3 font-mono text-xs">
                        {isScanned || isScanning ? (
                          <span className={rightCond ? 'text-emerald-700 font-semibold' : 'text-red-600'}>
                            {rightCond ? 'Doğru' : 'Yalan'}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2 px-3 font-mono text-xs font-semibold">
                        {isScanned ? (
                          <span className={passed ? 'text-emerald-700' : 'text-slate-400'}>
                            {passed ? '✓ Seçildi' : '✕ Keçmədi'}
                          </span>
                        ) : isScanning ? (
                          <span className="text-sky-700">Yoxlanır...</span>
                        ) : (
                          'Gözləyir'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // SEARCH ENGINE 2-TERM OR 3-TERM QUERY VISUALIZATION
  const stageReveal = Math.max(0.12, Math.min(1, progress / 0.35));
  const stageOverlap = Math.max(0.08, Math.min(1, (progress - 0.32) / 0.35));
  const stageFinal = Math.max(0.08, Math.min(1, (progress - 0.65) / 0.32));

  if (params.mode === 'search-2') {
    const pagesBoth = params.pagesA + params.pagesB - params.pagesUnionAB;
    const onlyA = params.pagesA - pagesBoth;
    const onlyB = params.pagesB - pagesBoth;

    return (
      <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">{params.termA} | {params.termB} (VƏ YA)</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {params.pagesUnionAB} min
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">{params.termA} + {params.termB}</div>
            <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
              {params.pagesA + params.pagesB} min
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">{params.termA} & {params.termB} (VƏ)</div>
            <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
              {computed.solution.isValid ? `${pagesBoth} min` : '—'}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1 flex items-center justify-center">
          <svg viewBox="0 0 600 280" className="w-full h-auto max-h-[300px]">
            {/* Search Query Pill Header inside SVG */}
            <rect x="85" y="14" width="430" height="30" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
            <text x="300" y="34" textAnchor="middle" className="fill-slate-800 text-xs font-mono font-semibold">
              Sorğu: "{params.termA} & {params.termB}" = ({params.pagesA} + {params.pagesB}) − {params.pagesUnionAB}
            </text>

            {/* Circle A */}
            <circle
              cx="235"
              cy="155"
              r="92"
              fill="#0284C7"
              fillOpacity={0.14 * stageReveal}
              stroke="#0284C7"
              strokeWidth="2.5"
            />
            {/* Circle B */}
            <circle
              cx="365"
              cy="155"
              r="92"
              fill="#D97706"
              fillOpacity={0.14 * stageReveal}
              stroke="#D97706"
              strokeWidth="2.5"
            />

            {/* Highlight Intersection A & B */}
            <ellipse
              cx="300"
              cy="155"
              rx="28"
              ry="65"
              fill="#059669"
              fillOpacity={0.28 * stageOverlap}
              stroke="#059669"
              strokeWidth="2"
              strokeDasharray="4 3"
            />

            <text x="155" y="64" textAnchor="middle" className="fill-sky-800 text-xs font-bold">
              {params.termA} ({params.pagesA} min)
            </text>
            <text x="445" y="64" textAnchor="middle" className="fill-amber-800 text-xs font-bold">
              {params.termB} ({params.pagesB} min)
            </text>

            <g opacity={stageFinal}>
              <rect x="148" y="138" width="66" height="32" rx="6" fill="#FFFFFF" stroke="#BAE6FD" />
              <text x="181" y="159" textAnchor="middle" className="fill-sky-900 text-sm font-mono font-bold">
                {computed.solution.isValid ? onlyA : '—'}
              </text>
              <text x="181" y="130" textAnchor="middle" className="fill-sky-800 text-[10px]">
                Yalnız {params.termA}
              </text>
            </g>

            <g opacity={stageOverlap}>
              <rect x="266" y="138" width="68" height="34" rx="6" fill="#ECFDF5" stroke="#34D399" strokeWidth="1.5" />
              <text x="300" y="160" textAnchor="middle" className="fill-emerald-950 text-base font-mono font-bold">
                {computed.solution.isValid ? pagesBoth : '—'}
              </text>
              <text x="300" y="128" textAnchor="middle" className="fill-emerald-800 text-[10px] font-bold">
                A & B
              </text>
            </g>

            <g opacity={stageFinal}>
              <rect x="386" y="138" width="66" height="32" rx="6" fill="#FFFFFF" stroke="#FDE68A" />
              <text x="419" y="159" textAnchor="middle" className="fill-amber-900 text-sm font-mono font-bold">
                {computed.solution.isValid ? onlyB : '—'}
              </text>
              <text x="419" y="130" textAnchor="middle" className="fill-amber-800 text-[10px]">
                Yalnız {params.termB}
              </text>
            </g>
          </svg>
        </div>
      </div>
    );
  }

  // 3-TERM SEARCH QUERY: A & (B | C) = (A & B) + (A & C) - (A & B & C)
  const result3 = params.pagesAB + params.pagesAC - params.pagesABC;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">{params.termA} & {params.termB}</div>
          <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
            {params.pagesAB} min
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">{params.termA} & {params.termC}</div>
          <div className="font-mono text-lg font-semibold text-amber-700 tabular-nums">
            {params.pagesAC} min
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">{params.termA} & ({params.termB} | {params.termC})</div>
          <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
            {computed.solution.isValid ? `${result3} min` : '—'}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1 flex items-center justify-center">
        <svg viewBox="0 0 600 300" className="w-full h-auto max-h-[320px]">
          <rect x="60" y="10" width="480" height="28" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="300" y="29" textAnchor="middle" className="fill-slate-800 text-xs font-mono font-semibold">
            {params.termA} & ({params.termB} | {params.termC}) = ({params.termA}&{params.termB}) + ({params.termA}&{params.termC}) − ({params.termA}&{params.termB}&{params.termC})
          </text>

          {/* Top Circle A */}
          <circle
            cx="300"
            cy="118"
            r="74"
            fill="#0284C7"
            fillOpacity={0.14 * stageReveal}
            stroke="#0284C7"
            strokeWidth="2.5"
          />
          {/* Bottom Left Circle B */}
          <circle
            cx="248"
            cy="196"
            r="74"
            fill="#D97706"
            fillOpacity={0.12 * stageReveal}
            stroke="#D97706"
            strokeWidth="2.5"
          />
          {/* Bottom Right Circle C */}
          <circle
            cx="352"
            cy="196"
            r="74"
            fill="#059669"
            fillOpacity={0.12 * stageReveal}
            stroke="#059669"
            strokeWidth="2.5"
          />

          <text x="300" y="64" textAnchor="middle" className="fill-sky-900 text-xs font-bold">
            {params.termA}
          </text>
          <text x="158" y="220" textAnchor="end" className="fill-amber-900 text-xs font-bold">
            {params.termB}
          </text>
          <text x="442" y="220" textAnchor="start" className="fill-emerald-900 text-xs font-bold">
            {params.termC}
          </text>

          {/* A & B only */}
          <g opacity={stageOverlap}>
            <rect x="220" y="135" width="54" height="26" rx="5" fill="#FFFFFF" stroke="#BAE6FD" />
            <text x="247" y="152" textAnchor="middle" className="fill-sky-900 text-xs font-mono font-bold">
              {params.pagesAB - params.pagesABC}
            </text>
          </g>

          {/* A & C only */}
          <g opacity={stageOverlap}>
            <rect x="326" y="135" width="54" height="26" rx="5" fill="#FFFFFF" stroke="#A7F3D0" />
            <text x="353" y="152" textAnchor="middle" className="fill-emerald-900 text-xs font-mono font-bold">
              {params.pagesAC - params.pagesABC}
            </text>
          </g>

          {/* Center A & B & C */}
          <g opacity={stageFinal}>
            <circle cx="300" cy="170" r="21" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
            <text x="300" y="175" textAnchor="middle" className="fill-emerald-950 text-sm font-mono font-bold">
              {params.pagesABC}
            </text>
          </g>

          <text x="300" y="288" textAnchor="middle" className="fill-slate-600 text-xs font-mono tabular-nums">
            Rənglənmiş 3 zonanın cəmi: ({params.pagesAB - params.pagesABC}) + {params.pagesABC} + ({params.pagesAC - params.pagesABC}) = {result3} min səhifə
          </text>
        </svg>
      </div>
    </div>
  );
}
