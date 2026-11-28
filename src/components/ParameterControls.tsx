import { TopicParams } from '../types/math';

interface ParameterControlsProps {
  config: TopicParams;
  onChange: (next: TopicParams) => void;
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (val: number) => void;
}

function SliderRow({ label, value, min, max, step = 1, unit, onChange }: SliderRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono font-semibold text-slate-900 tabular-nums">
          {value} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="math-slider w-full cursor-pointer"
      />
    </div>
  );
}

export function ParameterControls({ config, onChange }: ParameterControlsProps) {
  if (config.topic === 'work-pool') {
    const p = config.params;
    const unitTime = p.subtype === 'pool' ? 'saat' : 'gün';
    const update = (patch: Partial<typeof p>) =>
      onChange({ topic: 'work-pool', params: { ...p, ...patch } });

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => update({ subtype: 'pool' })}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              p.subtype === 'pool'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hovuz (Kranlar)
          </button>
          <button
            type="button"
            onClick={() => update({ subtype: 'workers', isBDrain: false, isCDrain: false })}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              p.subtype === 'workers'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            İşçi Briqadası
          </button>
        </div>

        <SliderRow
          label={p.subtype === 'pool' ? '1-ci kranın dolma müddəti' : '1-ci işçinin bitirmə müddəti'}
          value={p.rateA}
          min={2}
          max={24}
          unit={unitTime}
          onChange={(rateA) => update({ rateA })}
        />

        <div className="space-y-2">
          <SliderRow
            label={p.subtype === 'pool' ? '2-ci kranın müddəti' : '2-ci işçinin bitirmə müddəti'}
            value={p.rateB}
            min={2}
            max={30}
            unit={unitTime}
            onChange={(rateB) => update({ rateB })}
          />
          {p.subtype === 'pool' && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => update({ isBDrain: false })}
                className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  !p.isBDrain ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                + Doldurur
              </button>
              <button
                type="button"
                onClick={() => update({ isBDrain: true })}
                className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  p.isBDrain ? 'bg-white text-red-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                − Boşaldır
              </button>
            </div>
          )}
        </div>

        <SliderRow
          label="2-ci iştirakçının gecikməsi"
          value={p.delayB}
          min={0}
          max={10}
          unit={unitTime}
          onChange={(delayB) => update({ delayB })}
        />

        <SliderRow
          label={p.subtype === 'pool' ? '3-cü kran (0 = bağlı)' : '3-cü işçi (0 = yoxdur)'}
          value={p.rateC}
          min={0}
          max={24}
          unit={p.rateC === 0 ? 'bağlı' : unitTime}
          onChange={(rateC) => update({ rateC })}
        />

        {p.rateC > 0 && p.subtype === 'pool' && (
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => update({ isCDrain: false })}
              className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                !p.isCDrain ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              C: + Doldurur
            </button>
            <button
              type="button"
              onClick={() => update({ isCDrain: true })}
              className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                p.isCDrain ? 'bg-white text-red-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              C: − Boşaldır
            </button>
          </div>
        )}
      </div>
    );
  }

  if (config.topic === 'percentage') {
    const p = config.params;
    const update = (patch: Partial<typeof p>) =>
      onChange({ topic: 'percentage', params: { ...p, ...patch } });

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'sequential', label: 'Ardıcıl %' },
            { id: 'mixture', label: 'Məhlul' },
            { id: 'reverse', label: 'Tərs Faiz' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => update({ mode: m.id as typeof p.mode })}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                p.mode === m.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {p.mode === 'sequential' && (
          <>
            <SliderRow
              label="İlkin qiymət / ədəd"
              value={p.initialValue}
              min={50}
              max={1000}
              step={10}
              unit="AZN"
              onChange={(initialValue) => update({ initialValue })}
            />
            <SliderRow
              label="1-ci faiz dəyişməsi"
              value={p.pct1}
              min={-60}
              max={100}
              step={5}
              unit="%"
              onChange={(pct1) => update({ pct1 })}
            />
            <SliderRow
              label="2-ci faiz dəyişməsi"
              value={p.pct2}
              min={-60}
              max={100}
              step={5}
              unit="%"
              onChange={(pct2) => update({ pct2 })}
            />
          </>
        )}

        {p.mode === 'mixture' && (
          <>
            <SliderRow
              label="1-ci məhlul kütləsi"
              value={p.mass1}
              min={50}
              max={600}
              step={25}
              unit="qram"
              onChange={(mass1) => update({ mass1 })}
            />
            <SliderRow
              label="1-ci məhlul qatılığı"
              value={p.conc1}
              min={0}
              max={80}
              step={5}
              unit="%"
              onChange={(conc1) => update({ conc1 })}
            />
            <SliderRow
              label="2-ci məhlul kütləsi"
              value={p.mass2}
              min={50}
              max={600}
              step={25}
              unit="qram"
              onChange={(mass2) => update({ mass2 })}
            />
            <SliderRow
              label="2-ci məhlul qatılığı (0% = su)"
              value={p.conc2}
              min={0}
              max={100}
              step={5}
              unit="%"
              onChange={(conc2) => update({ conc2 })}
            />
          </>
        )}

        {p.mode === 'reverse' && (
          <>
            <SliderRow
              label="Son satış qiyməti"
              value={p.finalValue}
              min={20}
              max={500}
              step={1}
              unit="AZN"
              onChange={(finalValue) => update({ finalValue })}
            />
            <SliderRow
              label="Tətbiq olunan endirim / artım"
              value={p.pct1}
              min={-80}
              max={80}
              step={5}
              unit="%"
              onChange={(pct1) => update({ pct1 })}
            />
          </>
        )}
      </div>
    );
  }

  if (config.topic === 'age') {
    const p = config.params;
    const update = (patch: Partial<typeof p>) =>
      onChange({ topic: 'age', params: { ...p, ...patch } });

    return (
      <div className="space-y-4">
        <SliderRow
          label={`${p.personAName} — hazırkı yaş`}
          value={p.ageA}
          min={10}
          max={70}
          unit="yaş"
          onChange={(ageA) => update({ ageA })}
        />
        <SliderRow
          label={`${p.personBName} — hazırkı yaş`}
          value={p.ageB}
          min={1}
          max={50}
          unit="yaş"
          onChange={(ageB) => update({ ageB })}
        />
        <SliderRow
          label="Zaman sürüşməsi (− əvvəl, + sonra)"
          value={p.shiftYears}
          min={-Math.min(15, p.ageB)}
          max={25}
          unit="il"
          onChange={(shiftYears) => update({ shiftYears })}
        />
        <SliderRow
          label="3-cü şəxs yaşı (0 = 2 nəfər)"
          value={p.ageC}
          min={0}
          max={40}
          unit={p.ageC === 0 ? 'yoxdur' : 'yaş'}
          onChange={(ageC) => update({ ageC })}
        />
      </div>
    );
  }

  if (config.topic === 'river-boat') {
    const p = config.params;
    const update = (patch: Partial<typeof p>) =>
      onChange({ topic: 'river-boat', params: { ...p, ...patch } });

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'round-trip', label: 'Gediş-Gəliş' },
            { id: 'downstream', label: 'Axın ilə' },
            { id: 'upstream', label: 'Axına qarşı' },
            { id: 'two-boats', label: 'İki Qayıq' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => update({ mode: m.id as typeof p.mode })}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                p.mode === m.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <SliderRow
          label="Limanlar arası məsafə (S)"
          value={p.distance}
          min={15}
          max={150}
          step={5}
          unit="km"
          onChange={(distance) => update({ distance })}
        />
        <SliderRow
          label="Qayığın durğun sudakı sürəti"
          value={p.boatSpeed}
          min={4}
          max={35}
          unit="km/saat"
          onChange={(boatSpeed) => update({ boatSpeed })}
        />
        <SliderRow
          label="Çayın axma sürəti"
          value={p.riverSpeed}
          min={1}
          max={12}
          unit="km/saat"
          onChange={(riverSpeed) => update({ riverSpeed })}
        />
        {p.mode === 'two-boats' && (
          <SliderRow
            label="2-ci qayığın sürəti"
            value={p.boat2Speed}
            min={5}
            max={35}
            unit="km/saat"
            onChange={(boat2Speed) => update({ boat2Speed })}
          />
        )}
      </div>
    );
  }

  if (config.topic === 'venn') {
    const p = config.params;
    const update = (patch: Partial<typeof p>) =>
      onChange({ topic: 'venn', params: { ...p, ...patch } });

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => update({ setsCount: 2 })}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              p.setsCount === 2 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            2 Çoxluq (A və B)
          </button>
          <button
            type="button"
            onClick={() => update({ setsCount: 3 })}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              p.setsCount === 3 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            3 Çoxluq (A, B, C)
          </button>
        </div>

        {p.setsCount === 2 ? (
          <>
            <SliderRow
              label="Ümumi say (U)"
              value={p.totalU}
              min={15}
              max={60}
              unit="nəfər"
              onChange={(totalU) => update({ totalU })}
            />
            <SliderRow
              label={`${p.labelA} (|A|)`}
              value={p.countA}
              min={2}
              max={p.totalU}
              unit="nəfər"
              onChange={(countA) => update({ countA })}
            />
            <SliderRow
              label={`${p.labelB} (|B|)`}
              value={p.countB}
              min={2}
              max={p.totalU}
              unit="nəfər"
              onChange={(countB) => update({ countB })}
            />
            <SliderRow
              label="Heç birinə aid olmayanlar"
              value={p.neither}
              min={0}
              max={Math.max(0, p.totalU - Math.max(p.countA, p.countB))}
              unit="nəfər"
              onChange={(neither) => update({ neither })}
            />
          </>
        ) : (
          <>
            <SliderRow
              label="Üçünün kəsişməsi (A ∩ B ∩ C)"
              value={p.abc3}
              min={1}
              max={10}
              unit="nəfər"
              onChange={(abc3) => update({ abc3 })}
            />
            <SliderRow
              label={`Yalnız ${p.labelA}`}
              value={p.onlyA3}
              min={1}
              max={20}
              unit="nəfər"
              onChange={(onlyA3) => update({ onlyA3 })}
            />
            <SliderRow
              label={`Yalnız ${p.labelB}`}
              value={p.onlyB3}
              min={1}
              max={20}
              unit="nəfər"
              onChange={(onlyB3) => update({ onlyB3 })}
            />
            <SliderRow
              label={`Yalnız ${p.labelC}`}
              value={p.onlyC3}
              min={1}
              max={20}
              unit="nəfər"
              onChange={(onlyC3) => update({ onlyC3 })}
            />
            <SliderRow
              label="Heç biri (Kənar)"
              value={p.neither3}
              min={0}
              max={15}
              unit="nəfər"
              onChange={(neither3) => update({ neither3 })}
            />
          </>
        )}
      </div>
    );
  }

  // INFORMATICS QUERIES
  const p = config.params;
  const update = (patch: Partial<typeof p>) =>
    onChange({ topic: 'informatics', params: { ...p, ...patch } });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {[
          { id: 'search-2', label: '2 Açar Söz' },
          { id: 'search-3', label: '3 Açar Söz' },
          { id: 'db-table', label: 'Cədvəl (SQL)' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => update({ mode: m.id as typeof p.mode })}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              p.mode === m.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {p.mode === 'search-2' && (
        <>
          <SliderRow
            label={`"${p.termA}" sorğusu (|A|)`}
            value={p.pagesA}
            min={50}
            max={500}
            step={10}
            unit="min"
            onChange={(pagesA) => update({ pagesA })}
          />
          <SliderRow
            label={`"${p.termB}" sorğusu (|B|)`}
            value={p.pagesB}
            min={50}
            max={500}
            step={10}
            unit="min"
            onChange={(pagesB) => update({ pagesB })}
          />
          <SliderRow
            label={`"${p.termA} | ${p.termB}" (VƏ YA)`}
            value={p.pagesUnionAB}
            min={100}
            max={900}
            step={10}
            unit="min"
            onChange={(pagesUnionAB) => update({ pagesUnionAB })}
          />
        </>
      )}

      {p.mode === 'search-3' && (
        <>
          <SliderRow
            label={`${p.termA} & ${p.termB}`}
            value={p.pagesAB}
            min={60}
            max={400}
            step={10}
            unit="min"
            onChange={(pagesAB) => update({ pagesAB })}
          />
          <SliderRow
            label={`${p.termA} & ${p.termC}`}
            value={p.pagesAC}
            min={60}
            max={400}
            step={10}
            unit="min"
            onChange={(pagesAC) => update({ pagesAC })}
          />
          <SliderRow
            label={`Üçlü kəsişmə (${p.termA} & ${p.termB} & ${p.termC})`}
            value={p.pagesABC}
            min={10}
            max={200}
            step={10}
            unit="min"
            onChange={(pagesABC) => update({ pagesABC })}
          />
        </>
      )}

      {p.mode === 'db-table' && (
        <>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => update({ logicOp: 'AND' })}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                p.logicOp === 'AND' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              VƏ (AND)
            </button>
            <button
              type="button"
              onClick={() => update({ logicOp: 'OR' })}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                p.logicOp === 'OR' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              VƏ YA (OR)
            </button>
          </div>

          <SliderRow
            label="Minimum bal (Bal ≥)"
            value={p.minScore}
            min={70}
            max={95}
            step={1}
            unit="bal"
            onChange={(minScore) => update({ minScore })}
          />

          <SliderRow
            label="Maksimum yaş (Yaş ≤)"
            value={p.maxAge}
            min={17}
            max={25}
            step={1}
            unit="yaş"
            onChange={(maxAge) => update({ maxAge })}
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">Şəhər filtri</span>
              <button
                type="button"
                onClick={() => update({ negateCity: !p.negateCity })}
                className={`font-mono text-[11px] px-2 py-0.5 rounded border cursor-pointer ${
                  p.negateCity
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {p.negateCity ? 'DEYİL (NOT) Aktiv' : 'Normal (=)'}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {(['Hamısı', 'Bakı', 'Gəncə', 'Sumqayıt'] as const).map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => update({ cityFilter: city })}
                  className={`py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    p.cityFilter === city
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
