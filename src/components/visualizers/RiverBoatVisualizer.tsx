import { motion } from 'motion/react';
import { RiverBoatParams } from '../../types/math';
import { computeRiverBoat, formatNum } from '../../utils/mathEngine';

interface RiverBoatVisualizerProps {
  params: RiverBoatParams;
  progress: number;
}

export function RiverBoatVisualizer({ params, progress }: RiverBoatVisualizerProps) {
  const computed = computeRiverBoat(params);
  const { vDown, vUp, tDown, tTotal, canGoUpstream } = computed;

  const currentTime = progress * tTotal;
  const startX = 75;
  const endX = 525;
  const trackW = endX - startX;

  let boat1Km = 0;
  let boat1Dir: 'right' | 'left' = 'right';
  let boat1EffectiveSpeed = vDown;

  let boat2Km = params.distance;
  let showBoat2 = false;

  if (params.mode === 'downstream') {
    boat1Km = Math.min(params.distance, currentTime * vDown);
    boat1Dir = 'right';
    boat1EffectiveSpeed = vDown;
  } else if (params.mode === 'upstream') {
    boat1Km = canGoUpstream ? Math.max(0, params.distance - currentTime * vUp) : params.distance;
    boat1Dir = 'left';
    boat1EffectiveSpeed = vUp;
  } else if (params.mode === 'two-boats') {
    showBoat2 = true;
    boat1Km = Math.min(params.distance, currentTime * vDown);
    boat2Km = canGoUpstream ? Math.max(0, params.distance - currentTime * vUp) : params.distance;
    boat1Dir = 'right';
    boat1EffectiveSpeed = vDown;
  } else {
    // round-trip
    if (currentTime <= tDown) {
      boat1Km = Math.min(params.distance, currentTime * vDown);
      boat1Dir = 'right';
      boat1EffectiveSpeed = vDown;
    } else {
      const dtBack = currentTime - tDown;
      boat1Km = canGoUpstream ? Math.max(0, params.distance - dtBack * vUp) : params.distance;
      boat1Dir = 'left';
      boat1EffectiveSpeed = vUp;
    }
  }

  const boat1X = startX + (boat1Km / params.distance) * trackW;
  const boat2X = startX + (boat2Km / params.distance) * trackW;

  const totalDistanceCovered =
    params.mode === 'round-trip'
      ? currentTime <= tDown
        ? boat1Km
        : params.distance + (params.distance - boat1Km)
      : params.mode === 'upstream'
      ? params.distance - boat1Km
      : boat1Km;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4 select-none">
      {/* Live Physics Telemetry Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Keçən vaxt</div>
          <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatNum(currentTime, 2)} saat
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Cari real sürət</div>
          <div
            className={`font-mono text-lg font-semibold tabular-nums ${
              boat1Dir === 'right' ? 'text-emerald-700' : 'text-amber-700'
            }`}
          >
            {formatNum(boat1EffectiveSpeed, 1)} km/s
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          <div className="text-xs text-slate-500">Qət edilən yol</div>
          <div className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
            {formatNum(totalDistanceCovered, 1)} km
          </div>
        </div>
      </div>

      {/* River & Boat SVG Stage */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1 flex items-center justify-center">
        <svg viewBox="0 0 600 290" className="w-full h-auto max-h-[320px]">
          {/* Sky & Vector Header */}
          <text x="300" y="24" textAnchor="middle" className="fill-slate-700 text-xs font-medium">
            Çay axını sağa doğrudur: v_çay = {params.riverSpeed} km/saat
          </text>

          {/* River Channel */}
          <rect x="35" y="95" width="530" height="105" rx="10" fill="#E0F2FE" stroke="#7DD3FC" />

          {/* Animated River Flow Lines */}
          {[118, 148, 178].map((yPos, idx) => (
            <motion.line
              key={yPos}
              x1="48"
              y1={yPos}
              x2="552"
              y2={yPos}
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="16 20"
              animate={{ strokeDashoffset: [0, -36] }}
              transition={{
                repeat: Infinity,
                duration: Math.max(0.4, 2.5 / Math.max(1, params.riverSpeed)),
                ease: 'linear',
                delay: idx * 0.2,
              }}
            />
          ))}

          {/* Pier A & Pier B */}
          <g>
            <rect x={startX - 8} y="75" width="16" height="135" rx="3" fill="#334155" />
            <text x={startX} y="64" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
              Liman A (0 km)
            </text>
          </g>
          <g>
            <rect x={endX - 8} y="75" width="16" height="135" rx="3" fill="#334155" />
            <text x={endX} y="64" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
              Liman B ({params.distance} km)
            </text>
          </g>

          {/* Boat 1 Sprite & Velocity Vector Arrows */}
          <g transform={`translate(${boat1X}, 145)`}>
            {/* Vector Arrow Above Boat */}
            <g transform="translate(0, -34)">
              {boat1Dir === 'right' ? (
                <>
                  <line x1="-26" y1="0" x2="26" y2="0" stroke="#059669" strokeWidth="3" />
                  <polygon points="24,-5 34,0 24,5" fill="#059669" />
                  <rect x="-42" y="-22" width="84" height="18" rx="4" fill="#ECFDF5" stroke="#6EE7B7" />
                  <text
                    x="0"
                    y="-10"
                    textAnchor="middle"
                    className="fill-emerald-900 text-[10px] font-mono font-semibold"
                  >
                    {params.boatSpeed}+{params.riverSpeed}={vDown} km/s
                  </text>
                </>
              ) : (
                <>
                  <line x1="26" y1="0" x2="-26" y2="0" stroke="#D97706" strokeWidth="3" />
                  <polygon points="-24,-5 -34,0 -24,5" fill="#D97706" />
                  <rect x="-42" y="-22" width="84" height="18" rx="4" fill="#FEF3C7" stroke="#FCD34D" />
                  <text
                    x="0"
                    y="-10"
                    textAnchor="middle"
                    className="fill-amber-900 text-[10px] font-mono font-semibold"
                  >
                    {params.boatSpeed}−{params.riverSpeed}={vUp} km/s
                  </text>
                </>
              )}
            </g>

            {/* Boat Hull */}
            <g transform={boat1Dir === 'left' ? 'scale(-1, 1)' : undefined}>
              <path
                d="M -24 6 L 18 6 L 28 -4 L -20 -4 Z"
                fill="#0F172A"
              />
              <rect x="-12" y="-12" width="18" height="8" rx="2" fill="#0284C7" />
            </g>
          </g>

          {/* Optional Boat 2 (Two-boats meeting mode) */}
          {showBoat2 && (
            <g transform={`translate(${boat2X}, 172)`}>
              <g transform="translate(0, 26)">
                <rect x="-44" y="0" width="88" height="18" rx="4" fill="#FEF3C7" stroke="#FCD34D" />
                <text
                  x="0"
                  y="12"
                  textAnchor="middle"
                  className="fill-amber-900 text-[10px] font-mono font-semibold"
                >
                  {params.boat2Speed}−{params.riverSpeed}={vUp} km/s
                </text>
              </g>
              <g transform="scale(-1, 1)">
                <path d="M -22 6 L 16 6 L 26 -4 L -18 -4 Z" fill="#B45309" />
                <rect x="-10" y="-12" width="16" height="8" rx="2" fill="#F59E0B" />
              </g>
            </g>
          )}

          {/* Distance Scale Bar at Bottom */}
          <line x1={startX} y1="242" x2={endX} y2="242" stroke="#94A3B8" strokeWidth="2" />
          <circle cx={boat1X} cy="242" r="5" fill="#0284C7" />
          {showBoat2 && <circle cx={boat2X} cy="242" r="5" fill="#D97706" />}

          <text
            x="300"
            y="268"
            textAnchor="middle"
            className="fill-slate-600 text-xs font-mono tabular-nums"
          >
            {showBoat2
              ? `1-ci qayıq: ${formatNum(boat1Km, 1)} km | 2-ci qayıq: ${formatNum(boat2Km, 1)} km`
              : `Liman A-dan məsafə: ${formatNum(boat1Km, 1)} km / ${params.distance} km`}
          </text>
        </svg>
      </div>
    </div>
  );
}
