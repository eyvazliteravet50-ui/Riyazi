import { useState } from 'react';
import { VennParams } from '../../types/math';
import { computeVenn } from '../../utils/mathEngine';

interface VennVisualizerProps {
  params: VennParams;
  progress: number;
}

export function VennVisualizer({ params, progress }: VennVisualizerProps) {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const computed = computeVenn(params);

  // Stage animation opacities
  const stageOuter = Math.max(0.15, Math.min(1, progress / 0.28));
  const stageOverlap = Math.max(0.1, Math.min(1, (progress - 0.25) / 0.35));
  const stagePure = Math.max(0.1, Math.min(1, (progress - 0.6) / 0.35));

  if (params.setsCount === 3) {
    const totalA = params.onlyA3 + params.abOnly3 + params.acOnly3 + params.abc3;
    const totalB = params.onlyB3 + params.abOnly3 + params.bcOnly3 + params.abc3;
    const totalC = params.onlyC3 + params.acOnly3 + params.bcOnly3 + params.abc3;

    return (
      <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Ümumi (U)</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {computed.totalComputed} nəfər
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Üçlü kəsişmə (A∩B∩C)</div>
            <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
              {params.abc3} nəfər
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-slate-500">Heç biri (Kənar)</div>
            <div className="font-mono text-lg font-semibold text-slate-700 tabular-nums">
              {params.neither3} nəfər
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1 flex items-center justify-center">
          <svg viewBox="0 0 600 320" className="w-full h-auto max-h-[340px]">
            {/* Universal Set U */}
            <rect
              x="40"
              y="16"
              width="520"
              height="288"
              rx="14"
              fill="#F8FAFC"
              stroke="#94A3B8"
              strokeWidth="2"
            />
            <text x="56" y="38" className="fill-slate-700 text-xs font-mono font-semibold">
              U = {computed.totalComputed}
            </text>

            {/* Circle A (Top Left) */}
            <circle
              cx="250"
              cy="128"
              r="82"
              fill="#0284C7"
              fillOpacity={0.14 * stagePure}
              stroke="#0284C7"
              strokeWidth="2.5"
            />
            {/* Circle B (Top Right) */}
            <circle
              cx="350"
              cy="128"
              r="82"
              fill="#D97706"
              fillOpacity={0.14 * stagePure}
              stroke="#D97706"
              strokeWidth="2.5"
            />
            {/* Circle C (Bottom Center) */}
            <circle
              cx="300"
              cy="202"
              r="82"
              fill="#059669"
              fillOpacity={0.14 * stagePure}
              stroke="#059669"
              strokeWidth="2.5"
            />

            {/* Set Labels */}
            <text x="150" y="60" className="fill-sky-800 text-xs font-bold">
              {params.labelA} ({totalA})
            </text>
            <text x="450" y="60" textAnchor="end" className="fill-amber-800 text-xs font-bold">
              {params.labelB} ({totalB})
            </text>
            <text x="300" y="298" textAnchor="middle" className="fill-emerald-800 text-xs font-bold">
              {params.labelC} ({totalC})
            </text>

            {/* Region Numbers */}
            {/* Only A, B, C */}
            <g opacity={stagePure}>
              <text x="215" y="108" textAnchor="middle" className="fill-slate-900 text-base font-mono font-bold">
                {params.onlyA3}
              </text>
              <text x="385" y="108" textAnchor="middle" className="fill-slate-900 text-base font-mono font-bold">
                {params.onlyB3}
              </text>
              <text x="300" y="248" textAnchor="middle" className="fill-slate-900 text-base font-mono font-bold">
                {params.onlyC3}
              </text>
            </g>

            {/* Pairwise intersections */}
            <g opacity={stageOverlap}>
              <text x="300" y="96" textAnchor="middle" className="fill-slate-900 text-sm font-mono font-bold">
                {params.abOnly3}
              </text>
              <text x="248" y="182" textAnchor="middle" className="fill-slate-900 text-sm font-mono font-bold">
                {params.acOnly3}
              </text>
              <text x="352" y="182" textAnchor="middle" className="fill-slate-900 text-sm font-mono font-bold">
                {params.bcOnly3}
              </text>
            </g>

            {/* Center triple intersection */}
            <g opacity={stageOuter}>
              <circle cx="300" cy="152" r="20" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
              <text x="300" y="157" textAnchor="middle" className="fill-slate-900 text-base font-mono font-bold">
                {params.abc3}
              </text>
            </g>

            {/* Outside / Neither */}
            <g opacity={stageOuter}>
              <rect x="455" y="254" width="90" height="36" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
              <text x="500" y="276" textAnchor="middle" className="fill-slate-700 text-xs font-mono font-semibold">
                Heç biri: {params.neither3}
              </text>
            </g>
          </svg>
        </div>
      </div>
    );
  }

  // 2-SET VENN DIAGRAM
  const { onlyA, onlyB, bothAB, unionCount } = computed;
  const maxDots = Math.min(48, Math.max(0, params.totalU));

  const renderDotCluster = (
    count: number,
    cx: number,
    cy: number,
    cols: number,
    color: string,
    opacity: number
  ) => {
    const safeCount = Math.max(0, Math.min(count, maxDots));
    return Array.from({ length: safeCount }).map((_, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const dx = (c - (cols - 1) / 2) * 11;
      const dy = (r - Math.floor((safeCount - 1) / cols) / 2) * 11;
      return (
        <circle
          key={idx}
          cx={cx + dx}
          cy={cy + dy}
          r="3.6"
          fill={color}
          opacity={opacity}
        />
      );
    });
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
      {/* Live Readout Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Birləşmə (A ∪ B)</div>
          <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {computed.solution.isValid ? `${unionCount} nəfər` : '—'}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Ortaq kəsişmə (A ∩ B)</div>
          <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
            {computed.solution.isValid ? `${bothAB} nəfər` : '—'}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Yalnız A / Yalnız B</div>
          <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
            {computed.solution.isValid ? `${onlyA} / ${onlyB}` : '—'}
          </div>
        </div>
      </div>

      {/* Interactive 2-Set SVG */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1 flex flex-col items-center justify-center gap-2">
        <svg viewBox="0 0 600 285" className="w-full h-auto max-h-[310px]">
          {/* Universal Box */}
          <rect
            x="32"
            y="14"
            width="536"
            height="256"
            rx="14"
            fill="#F8FAFC"
            stroke="#94A3B8"
            strokeWidth="2"
          />
          <text x="50" y="38" className="fill-slate-800 text-xs font-mono font-bold">
            Ümumi (U) = {params.totalU}
          </text>

          {/* Circle A */}
          <circle
            cx="235"
            cy="145"
            r="96"
            fill="#0284C7"
            fillOpacity={selectedRegion === 'onlyA' ? 0.24 : 0.12}
            stroke="#0284C7"
            strokeWidth="2.5"
            className="cursor-pointer transition-all"
            onClick={() => setSelectedRegion(selectedRegion === 'onlyA' ? null : 'onlyA')}
          />

          {/* Circle B */}
          <circle
            cx="365"
            cy="145"
            r="96"
            fill="#D97706"
            fillOpacity={selectedRegion === 'onlyB' ? 0.24 : 0.12}
            stroke="#D97706"
            strokeWidth="2.5"
            className="cursor-pointer transition-all"
            onClick={() => setSelectedRegion(selectedRegion === 'onlyB' ? null : 'onlyB')}
          />

          {/* Interactive Hit Target for Center A ∩ B */}
          <ellipse
            cx="300"
            cy="145"
            rx="32"
            ry="68"
            fill="#059669"
            fillOpacity={selectedRegion === 'both' ? 0.28 : 0.08}
            className="cursor-pointer"
            onClick={() => setSelectedRegion(selectedRegion === 'both' ? null : 'both')}
          />

          {/* Circle Titles */}
          <text x="165" y="40" textAnchor="middle" className="fill-sky-800 text-xs font-bold">
            {params.labelA} (|A|={params.countA})
          </text>
          <text x="435" y="40" textAnchor="middle" className="fill-amber-800 text-xs font-bold">
            {params.labelB} (|B|={params.countB})
          </text>

          {/* Animated Dots inside regions when valid */}
          {computed.solution.isValid && (
            <>
              {renderDotCluster(onlyA, 185, 165, 4, '#0284C7', stagePure)}
              {renderDotCluster(bothAB, 300, 165, 3, '#059669', stageOverlap)}
              {renderDotCluster(onlyB, 415, 165, 4, '#D97706', stagePure)}
              {renderDotCluster(params.neither, 518, 225, 4, '#64748B', stageOuter)}
            </>
          )}

          {/* Region Value Badges */}
          <g opacity={stagePure}>
            <rect x="155" y="102" width="60" height="28" rx="6" fill="#FFFFFF" stroke="#BAE6FD" />
            <text x="185" y="121" textAnchor="middle" className="fill-sky-900 text-sm font-mono font-bold">
              {computed.solution.isValid ? onlyA : '—'}
            </text>
            <text x="185" y="94" textAnchor="middle" className="fill-sky-800 text-[10px] font-medium">
              Yalnız A
            </text>
          </g>

          <g opacity={stageOverlap}>
            <rect x="270" y="102" width="60" height="28" rx="6" fill="#ECFDF5" stroke="#6EE7B7" />
            <text x="300" y="121" textAnchor="middle" className="fill-emerald-900 text-sm font-mono font-bold">
              {computed.solution.isValid ? bothAB : '—'}
            </text>
            <text x="300" y="94" textAnchor="middle" className="fill-emerald-800 text-[10px] font-semibold">
              A ∩ B
            </text>
          </g>

          <g opacity={stagePure}>
            <rect x="385" y="102" width="60" height="28" rx="6" fill="#FFFFFF" stroke="#FDE68A" />
            <text x="415" y="121" textAnchor="middle" className="fill-amber-900 text-sm font-mono font-bold">
              {computed.solution.isValid ? onlyB : '—'}
            </text>
            <text x="415" y="94" textAnchor="middle" className="fill-amber-800 text-[10px] font-medium">
              Yalnız B
            </text>
          </g>

          {/* Neither Box */}
          <g opacity={stageOuter}>
            <rect x="466" y="218" width="90" height="36" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
            <text x="511" y="240" textAnchor="middle" className="fill-slate-700 text-xs font-mono font-semibold">
              Heç biri: {params.neither}
            </text>
          </g>
        </svg>

        <div className="text-xs text-slate-500 text-center">
          {selectedRegion === 'onlyA' &&
            `Yalnız ${params.labelA}: |A| − |A ∩ B| = ${params.countA} − ${bothAB} = ${onlyA}`}
          {selectedRegion === 'both' &&
            `Hər ikisi (A ∩ B): (${params.countA} + ${params.countB}) − ${unionCount} = ${bothAB}`}
          {selectedRegion === 'onlyB' &&
            `Yalnız ${params.labelB}: |B| − |A ∩ B| = ${params.countB} − ${bothAB} = ${onlyB}`}
          {!selectedRegion && 'Hissənin düsturunu görmək üçün diaqram sahələrinə klikləyin.'}
        </div>
      </div>
    </div>
  );
}
