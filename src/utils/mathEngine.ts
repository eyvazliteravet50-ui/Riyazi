import {
  AgeParams,
  ComputedSolution,
  InformaticsDbRow,
  InformaticsParams,
  PercentageParams,
  RiverBoatParams,
  TopicParams,
  VennParams,
  WorkPoolParams,
} from '../types/math';

export function formatNum(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  const rounded = Math.round(n * Math.pow(10, decimals)) / Math.pow(10, decimals);
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

export function formatHours(h: number): string {
  if (!Number.isFinite(h) || h < 0) return '—';
  const totalMinutes = Math.round(h * 60);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (mins === 0) return `${hrs} saat`;
  if (hrs === 0) return `${mins} dəqiqə`;
  return `${hrs} saat ${mins} dəq (${formatNum(h, 2)} saat)`;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function formatFraction(num: number, den: number): string {
  if (den === 0) return '0';
  const d = gcd(num, den);
  const n = Math.round(num / d);
  const dn = Math.round(den / d);
  if (dn === 1) return `${n}`;
  return `${n}/${dn}`;
}

export interface WorkPoolComputed {
  solution: ComputedSolution;
  totalTime: number;
  preWork: number;
  rateCombined: number;
  neverFills: boolean;
}

export function computeWorkPool(p: WorkPoolParams): WorkPoolComputed {
  const unitTime = p.subtype === 'pool' ? 'saat' : 'gün';
  const actorA = p.subtype === 'pool' ? '1-ci kran' : '1-ci işçi';
  const actorB = p.subtype === 'pool' ? (p.isBDrain ? 'Boşaldan kran (B)' : '2-ci kran') : '2-ci işçi';
  const actorC = p.subtype === 'pool' ? (p.isCDrain ? 'Boşaldan kran (C)' : '3-cü kran') : '3-cü işçi';

  const rA = 1 / p.rateA;
  const rB = p.isBDrain ? -1 / p.rateB : 1 / p.rateB;
  const rC = p.rateC > 0 ? (p.isCDrain ? -1 / p.rateC : 1 / p.rateC) : 0;

  const preWork = Math.min(1, p.delayB * rA);
  const rateCombined = rA + rB + rC;

  if (p.delayB > 0 && preWork >= 1) {
    const totalTime = p.rateA;
    return {
      totalTime,
      preWork: 1,
      rateCombined: rA,
      neverFills: false,
      solution: {
        isValid: true,
        finalAnswerLabel: p.subtype === 'pool' ? 'Tam dolma müddəti' : 'İşin bitmə müddəti',
        finalAnswerValue: `${formatNum(totalTime)} ${unitTime}`,
        keyInsight: `${actorA} gecikmə müddəti (${p.delayB} ${unitTime}) bitməmiş işi təkbaşına tamamlayır.`,
        steps: [
          {
            index: 1,
            title: `${actorA} məhsuldarlığı`,
            explanation: `Bir ${unitTime}da görülən işin hissəsi hesablanır.`,
            formula: `v₁ = 1 / ${p.rateA}`,
            thresholdStart: 0,
            thresholdEnd: 0.45,
          },
          {
            index: 2,
            title: 'Tək işləmə mərhələsi',
            explanation: `${p.delayB} ${unitTime} ərzində iş tam (100%) tamamlanır.`,
            formula: `t = ${p.rateA} ${unitTime} ≤ ${p.delayB} ${unitTime}`,
            thresholdStart: 0.45,
            thresholdEnd: 1,
          },
        ],
      },
    };
  }

  if (rateCombined <= 1e-6) {
    return {
      totalTime: 10,
      preWork,
      rateCombined,
      neverFills: true,
      solution: {
        isValid: false,
        warningMessage: 'Boşalma sürəti dolma sürətindən böyük və ya bərabərdir — hovuz tam dolmur.',
        finalAnswerLabel: 'Nəticə',
        finalAnswerValue: 'Hovuz dolmur',
        keyInsight: 'Müsbət gələn axın cəmi mənfi çıxış axınını üstələməlidir ki, net artım olsun.',
        steps: [
          {
            index: 1,
            title: 'Ayrı-ayrı sürətlər',
            explanation: 'Hər bir kranın 1 saatlıq gücü müqayisə olunur.',
            formula: `v_net = 1/${p.rateA} ${p.isBDrain ? '-' : '+'} 1/${p.rateB}${p.rateC > 0 ? ` ${p.isCDrain ? '-' : '+'} 1/${p.rateC}` : ''} = ${formatNum(rateCombined, 3)}`,
            thresholdStart: 0,
            thresholdEnd: 0.5,
          },
          {
            index: 2,
            title: 'Axın balansı',
            explanation: 'Net sürət ≤ 0 olduğu üçün hovuzda su səviyyəsi arta bilmir.',
            formula: `v_net ≤ 0 ⇒ Tam dolma mümkün deyil`,
            thresholdStart: 0.5,
            thresholdEnd: 1,
          },
        ],
      },
    };
  }

  const remaining = 1 - preWork;
  const tRem = remaining / rateCombined;
  const totalTime = p.delayB + tRem;

  const rateExpr = [
    `1/${p.rateA}`,
    `${p.isBDrain ? '-' : '+'} 1/${p.rateB}`,
    ...(p.rateC > 0 ? [`${p.isCDrain ? '-' : '+'} 1/${p.rateC}`] : []),
  ].join(' ');

  const steps =
    p.delayB > 0
      ? [
          {
            index: 1,
            title: '1 vahid zamanda görülən iş',
            explanation: `Hər kranın/işçinin 1 ${unitTime}da gördüyü hissə tapılır.`,
            formula: `v_A = 1/${p.rateA}, v_B = ${p.isBDrain ? '-' : '+'}1/${p.rateB}${p.rateC > 0 ? `, v_C = ${p.isCDrain ? '-' : '+'}1/${p.rateC}` : ''}`,
            thresholdStart: 0,
            thresholdEnd: 0.25,
          },
          {
            index: 2,
            title: `${actorA} təkbaşına işləyir`,
            explanation: `İlk ${p.delayB} ${unitTime} yalnız ${actorA} çalışır və işin müəyyən hissəsini görür.`,
            formula: `A₁ = ${p.delayB} × (1/${p.rateA}) = ${formatFraction(p.delayB, p.rateA)} (${formatNum(preWork * 100, 1)}%)`,
            thresholdStart: 0.25,
            thresholdEnd: 0.52,
          },
          {
            index: 3,
            title: 'Birgə məhsuldarlıq',
            explanation: `Qalan ${formatNum(remaining * 100, 1)}% hissəni birlikdə tamamlayırlar.`,
            formula: `v_birgə = ${rateExpr} = ${formatNum(rateCombined, 4)} / ${unitTime}`,
            thresholdStart: 0.52,
            thresholdEnd: 0.78,
          },
          {
            index: 4,
            title: 'Ümumi müddət',
            explanation: 'Əvvəlki vaxt ilə qalan hissənin bitmə vaxtı toplanır.',
            formula: `T = ${p.delayB} + ${formatNum(remaining, 3)} / ${formatNum(rateCombined, 4)} = ${formatNum(totalTime, 2)} ${unitTime}`,
            thresholdStart: 0.78,
            thresholdEnd: 1,
          },
        ]
      : [
          {
            index: 1,
            title: '1 vahid zaman payı',
            explanation: `Bütün işi 1 tam vahid (${p.capacity} ${p.subtype === 'pool' ? 'litr' : 'hissə'}) qəbul edib 1 ${unitTime}lıq payları yazırıq.`,
            formula: `v_A = 1/${p.rateA} (${formatNum((p.capacity / p.rateA), 1)} ${p.subtype === 'pool' ? 'L' : 'vh'}/${unitTime})`,
            thresholdStart: 0,
            thresholdEnd: 0.3,
          },
          {
            index: 2,
            title: 'Sürətlərin cəbr cəmi',
            explanation: `${actorB}${p.rateC > 0 ? ` və ${actorC}` : ''} axına ${p.isBDrain ? 'əks (çıxılır)' : 'uyğun (toplanır)'} təsir edir.`,
            formula: `1/T = ${rateExpr} = ${formatNum(rateCombined, 4)}`,
            thresholdStart: 0.3,
            thresholdEnd: 0.65,
          },
          {
            index: 3,
            title: 'Tam dolma/bitmə vaxtı',
            explanation: 'Ümumi işi (1) birgə sürətə bölərək yekun vaxtı tapırıq.',
            formula: `T = 1 / (${formatNum(rateCombined, 4)}) = ${formatNum(totalTime, 2)} ${unitTime}`,
            thresholdStart: 0.65,
            thresholdEnd: 1,
          },
        ];

  return {
    totalTime,
    preWork,
    rateCombined,
    neverFills: false,
    solution: {
      isValid: true,
      finalAnswerLabel: p.subtype === 'pool' ? 'Tam dolma vaxtı' : 'Ümumi iş vaxtı',
      finalAnswerValue:
        p.subtype === 'pool' ? formatHours(totalTime) : `${formatNum(totalTime, 2)} gün`,
      keyInsight:
        p.subtype === 'pool'
          ? 'İşçi-hovuz məsələlərində əsas qayda: vaxtlar toplanmır, 1 saatda görülən iş hissələri (1/t) toplanır.'
          : 'İşçilər birlikdə işlədikdə onların gündəlik iş sürətləri (1/gün) toplanır.',
      steps,
    },
  };
}

export function computePercentage(p: PercentageParams): ComputedSolution {
  if (p.mode === 'sequential') {
    const after1 = p.initialValue * (1 + p.pct1 / 100);
    const after2 = after1 * (1 + p.pct2 / 100);
    const netPct = ((after2 - p.initialValue) / p.initialValue) * 100;
    const sign1 = p.pct1 >= 0 ? '+' : '';
    const sign2 = p.pct2 >= 0 ? '+' : '';
    const netSign = netPct >= 0 ? '+' : '';

    return {
      isValid: true,
      finalAnswerLabel: 'Yekun qiymət və ümumi dəyişmə',
      finalAnswerValue: `${formatNum(after2, 2)} (${netSign}${formatNum(netPct, 2)}%)`,
      keyInsight:
        'İkinci faiz əməliyyatı ilkin ədədə deyil, birinci dəyişmədən sonra alınan yeni əsasə (bazaya) tətbiq olunur.',
      steps: [
        {
          index: 1,
          title: 'Başlanğıc baza (100%)',
          explanation: 'İlkin qiyməti tam 100% baza kimi qəbul edirik.',
          formula: `B₀ = ${formatNum(p.initialValue)} (100%)`,
          thresholdStart: 0,
          thresholdEnd: 0.28,
        },
        {
          index: 2,
          title: `1-ci mərhələ (${sign1}${p.pct1}%)`,
          explanation: `İlkin baza ${Math.abs(p.pct1)}% ${p.pct1 >= 0 ? 'artır' : 'azalır'}.`,
          formula: `B₁ = ${formatNum(p.initialValue)} × (1 ${p.pct1 >= 0 ? '+' : '-'} ${Math.abs(p.pct1)}/100) = ${formatNum(after1, 2)}`,
          thresholdStart: 0.28,
          thresholdEnd: 0.62,
        },
        {
          index: 3,
          title: `2-ci mərhələ (${sign2}${p.pct2}%)`,
          explanation: `İndi yeni baza (${formatNum(after1, 2)}) üzərindən ${Math.abs(p.pct2)}% ${p.pct2 >= 0 ? 'artım' : 'endirim'} hesablanır.`,
          formula: `B₂ = ${formatNum(after1, 2)} × ${formatNum(1 + p.pct2 / 100, 2)} = ${formatNum(after2, 2)}`,
          thresholdStart: 0.62,
          thresholdEnd: 0.85,
        },
        {
          index: 4,
          title: 'Ümumi faiz fərqi',
          explanation: 'Son nəticə ilkin 100% ilə müqayisə olunur.',
          formula: `Δ = (${formatNum(after2, 2)} - ${formatNum(p.initialValue)}) / ${formatNum(p.initialValue)} × 100% = ${netSign}${formatNum(netPct, 2)}%`,
          thresholdStart: 0.85,
          thresholdEnd: 1,
        },
      ],
    };
  }

  if (p.mode === 'mixture') {
    const s1 = (p.mass1 * p.conc1) / 100;
    const s2 = (p.mass2 * p.conc2) / 100;
    const totalM = p.mass1 + p.mass2;
    const totalS = s1 + s2;
    const finalConc = totalM > 0 ? (totalS / totalM) * 100 : 0;

    return {
      isValid: totalM > 0,
      finalAnswerLabel: 'Yeni məhlulun faiz qatılığı',
      finalAnswerValue: `${formatNum(finalConc, 2)}% (${formatNum(totalS, 1)} q maddə)`,
      keyInsight:
        'Məhlullar qarışdırıldıqda həm həll olan maddənin kütləsi, həm də ümumi məhlul kütləsi toplanır.',
      steps: [
        {
          index: 1,
          title: '1-ci qabdakı saf maddə',
          explanation: `${p.mass1} q məhlulun ${p.conc1}%-i saf maddədir.`,
          formula: `m₁ = ${p.mass1} × ${p.conc1}/100 = ${formatNum(s1, 2)} q`,
          thresholdStart: 0,
          thresholdEnd: 0.3,
        },
        {
          index: 2,
          title: '2-ci qabdakı saf maddə',
          explanation:
            p.conc2 === 0
              ? `${p.mass2} q saf su (0% duz) əlavə olunur.`
              : `${p.mass2} q əlavənin ${p.conc2}%-i saf maddədir.`,
          formula: `m₂ = ${p.mass2} × ${p.conc2}/100 = ${formatNum(s2, 2)} q`,
          thresholdStart: 0.3,
          thresholdEnd: 0.62,
        },
        {
          index: 3,
          title: 'Qarışıq qanunu',
          explanation: 'Cəm maddə kütləsi cəm məhlul kütləsinə bölünür.',
          formula: `P = (${formatNum(s1, 1)} + ${formatNum(s2, 1)}) / (${p.mass1} + ${p.mass2}) × 100% = ${formatNum(finalConc, 2)}%`,
          thresholdStart: 0.62,
          thresholdEnd: 1,
        },
      ],
    };
  }

  // reverse mode
  const factor = 1 + p.pct1 / 100;
  if (factor <= 0) {
    return {
      isValid: false,
      warningMessage: '100% və daha çox endirim zamanı ilkin qiyməti bərpa etmək mümkün deyil.',
      finalAnswerLabel: 'İlkin qiymət',
      finalAnswerValue: 'Mümkün deyil',
      keyInsight: 'Son qiymət müsbət faiz payına uyğun gəlməlidir.',
      steps: [],
    };
  }
  const initialFound = p.finalValue / factor;
  const remainPct = 100 + p.pct1;

  return {
    isValid: true,
    finalAnswerLabel: 'Dəyişmədən əvvəlki ilkin qiymət (100%)',
    finalAnswerValue: `${formatNum(initialFound, 2)} AZN`,
    keyInsight:
      'Faizə görə ədədi tapmaq üçün son qiyməti onun uyğun gəldiyi faizə bölüb 100-ə vurmaq lazımdır.',
    steps: [
      {
        index: 1,
        title: 'Son qiymətin faiz ekvivalenti',
        explanation: `${p.pct1 < 0 ? `${Math.abs(p.pct1)}% endirimdən` : `${p.pct1}% artımdan`} sonra məhsul ${remainPct}% dəyərindədir.`,
        formula: `100% ${p.pct1 >= 0 ? '+' : '-'} ${Math.abs(p.pct1)}% = ${remainPct}%`,
        thresholdStart: 0,
        thresholdEnd: 0.35,
      },
      {
        index: 2,
        title: '1%-in qiyməti',
        explanation: `Verilən ${p.finalValue} AZN məbləği ${remainPct} hissəyə bölürük.`,
        formula: `1% = ${p.finalValue} / ${remainPct} = ${formatNum(p.finalValue / remainPct, 2)} AZN`,
        thresholdStart: 0.35,
        thresholdEnd: 0.7,
      },
      {
        index: 3,
        title: '100%-lik ilkin dəyər',
        explanation: '1%-in qiymətini 100-ə vuraraq əvvəlki qiyməti tapırıq.',
        formula: `İlkin = (${p.finalValue} × 100) / ${remainPct} = ${formatNum(initialFound, 2)} AZN`,
        thresholdStart: 0.7,
        thresholdEnd: 1,
      },
    ],
  };
}

export function computeAge(p: AgeParams): ComputedSolution {
  const minCurrent = p.ageC > 0 ? Math.min(p.ageA, p.ageB, p.ageC) : Math.min(p.ageA, p.ageB);
  const validShift = minCurrent + p.shiftYears >= 0;
  const diff = Math.abs(p.ageA - p.ageB);
  const targetA = p.ageA + p.shiftYears;
  const targetB = p.ageB + p.shiftYears;
  const targetC = p.ageC > 0 ? p.ageC + p.shiftYears : 0;

  const shiftLabel =
    p.shiftYears > 0
      ? `${p.shiftYears} il sonra`
      : p.shiftYears < 0
      ? `${Math.abs(p.shiftYears)} il əvvəl`
      : 'Hazırda';

  if (!validShift) {
    return {
      isValid: false,
      warningMessage: 'Keçmişə gedən il sayı iştirakçının hazırkı yaşından böyük ola bilməz.',
      finalAnswerLabel: 'Nəticə',
      finalAnswerValue: 'Doğumdan əvvəlki dövr',
      keyInsight: 'Yaş mənfi ola bilməz.',
      steps: [],
    };
  }

  const ratioNow = p.ageB > 0 ? p.ageA / p.ageB : 0;
  const ratioTarget = targetB > 0 ? targetA / targetB : 0;

  return {
    isValid: true,
    finalAnswerLabel: `${shiftLabel} yaşlar və fərq`,
    finalAnswerValue:
      p.ageC > 0
        ? `${targetA}, ${targetB} və ${targetC} yaş (Cəm: ${targetA + targetB + targetC})`
        : `${targetA} və ${targetB} yaş (Nisbət: ${formatNum(ratioTarget, 2)}×)`,
    keyInsight:
      'İki insan arasındakı yaş fərqi zaman keçdikcə heç vaxt dəyişmir (Δ = sabit), lakin yaşların nisbəti dəyişir!',
    steps: [
      {
        index: 1,
        title: 'Hazırkı yaşlar və sabit fərq',
        explanation: `Bu gün yaş fərqi ${diff} ildir və bu fərq bütün illərdə sabit qalacaq.`,
        formula: `|${p.ageA} - ${p.ageB}| = ${diff} il (Nisbət: ${formatNum(ratioNow, 2)}×)`,
        thresholdStart: 0,
        thresholdEnd: 0.3,
      },
      {
        index: 2,
        title: `Zaman sürüşməsi (${shiftLabel})`,
        explanation: `Zaman oxunda ${p.shiftYears >= 0 ? 'irəli' : 'geriyə'} getdikdə hər bir şəxsin yaşı eyni +(${p.shiftYears}) qədər dəyişir.`,
        formula:
          p.ageC > 0
            ? `Cəm dəyişməsi = 3 × (${p.shiftYears}) = ${3 * p.shiftYears} il`
            : `${p.personAName}: ${p.ageA} + (${p.shiftYears}), ${p.personBName}: ${p.ageB} + (${p.shiftYears})`,
        thresholdStart: 0.3,
        thresholdEnd: 0.7,
      },
      {
        index: 3,
        title: 'Hədəf vəziyyətdə yoxlama',
        explanation: `Yeni yaşlar arasında fərq yenə ${diff} il olaraq qalır.`,
        formula:
          p.ageC > 0
            ? `${targetA} + ${targetB} + ${targetC} = ${targetA + targetB + targetC} yaş`
            : `${targetA} - ${targetB} = ${diff} il | Nisbət = ${targetA}/${targetB} = ${formatNum(ratioTarget, 2)}×`,
        thresholdStart: 0.7,
        thresholdEnd: 1,
      },
    ],
  };
}

export interface RiverComputed {
  solution: ComputedSolution;
  vDown: number;
  vUp: number;
  tDown: number;
  tUp: number;
  tTotal: number;
  canGoUpstream: boolean;
}

export function computeRiverBoat(p: RiverBoatParams): RiverComputed {
  const vDown = p.boatSpeed + p.riverSpeed;
  const vUp = p.boatSpeed - p.riverSpeed;
  const canGoUpstream = vUp > 0;

  if (p.mode === 'downstream') {
    const tDown = p.distance / vDown;
    return {
      vDown,
      vUp,
      tDown,
      tUp: 0,
      tTotal: tDown,
      canGoUpstream: true,
      solution: {
        isValid: true,
        finalAnswerLabel: 'Axın ilə çatma müddəti',
        finalAnswerValue: formatHours(tDown),
        keyInsight: 'Axın ilə hərəkət edərkən çay qayığa kömək edir: sürətlər toplanır (v_q + v_ç).',
        steps: [
          {
            index: 1,
            title: 'Axın ilə sürət',
            explanation: 'Qayığın durğun sudakı sürətinə çayın sürəti əlavə olunur.',
            formula: `v_axın = ${p.boatSpeed} + ${p.riverSpeed} = ${vDown} km/saat`,
            thresholdStart: 0,
            thresholdEnd: 0.45,
          },
          {
            index: 2,
            title: 'Hərəkət vaxtı',
            explanation: 'Ümumi məsafə effektiv axın sürətinə bölünür.',
            formula: `t = ${p.distance} / ${vDown} = ${formatNum(tDown, 2)} saat`,
            thresholdStart: 0.45,
            thresholdEnd: 1,
          },
        ],
      },
    };
  }

  if (p.mode === 'upstream') {
    if (!canGoUpstream) {
      return {
        vDown,
        vUp,
        tDown: 0,
        tUp: 0,
        tTotal: 1,
        canGoUpstream: false,
        solution: {
          isValid: false,
          warningMessage: 'Qayığın sürəti çayın sürətindən böyük olmalıdır (v_qayıq > v_çay), əks halda geri axır.',
          finalAnswerLabel: 'Nəticə',
          finalAnswerValue: 'Axına qarşı gedə bilmir',
          keyInsight: 'Axına qarşı hərəkət üçün v_qayıq > v_çay şərti ödənməlidir.',
          steps: [],
        },
      };
    }
    const tUp = p.distance / vUp;
    return {
      vDown,
      vUp,
      tDown: 0,
      tUp,
      tTotal: tUp,
      canGoUpstream: true,
      solution: {
        isValid: true,
        finalAnswerLabel: 'Axına qarşı çatma müddəti',
        finalAnswerValue: formatHours(tUp),
        keyInsight: 'Axına qarşı hərəkətdə çay müqavimət göstərir: qayığın sürətindən çayın sürəti çıxılır.',
        steps: [
          {
            index: 1,
            title: 'Axına qarşı sürət',
            explanation: 'Çayın əks istiqamətdə təsiri qayığın sürətini azaldır.',
            formula: `v_əks = ${p.boatSpeed} - ${p.riverSpeed} = ${vUp} km/saat`,
            thresholdStart: 0,
            thresholdEnd: 0.45,
          },
          {
            index: 2,
            title: 'Hərəkət vaxtı',
            explanation: 'Məsafə azaldılmış sürətə bölünür.',
            formula: `t = ${p.distance} / ${vUp} = ${formatNum(tUp, 2)} saat`,
            thresholdStart: 0.45,
            thresholdEnd: 1,
          },
        ],
      },
    };
  }

  if (p.mode === 'two-boats') {
    const v2Up = p.boat2Speed - p.riverSpeed;
    const vRel = p.boatSpeed + p.boat2Speed;
    const tMeet = p.distance / vRel;
    const xMeet = vDown * tMeet;

    return {
      vDown,
      vUp: v2Up,
      tDown: tMeet,
      tUp: tMeet,
      tTotal: tMeet,
      canGoUpstream: v2Up > 0,
      solution: {
        isValid: v2Up > 0,
        warningMessage: v2Up <= 0 ? '2-ci qayığın sürəti çayın sürətindən kiçikdir.' : undefined,
        finalAnswerLabel: 'Görüşmə vaxtı və yeri',
        finalAnswerValue: `${formatHours(tMeet)} (${formatNum(xMeet, 1)} km-də)`,
        keyInsight:
          'Çayda qarşı-qarşıya gələn iki qayığın yaxınlaşma sürətində çayın sürəti ixtisar gedir: (v₁+c) + (v₂-c) = v₁ + v₂!',
        steps: [
          {
            index: 1,
            title: 'Hər qayığın real sürəti',
            explanation: '1-ci qayıq axınla (+c), 2-ci qayıq axına qarşı (-c) üzür.',
            formula: `v₁_real = ${p.boatSpeed}+${p.riverSpeed}=${vDown}, v₂_real = ${p.boat2Speed}-${p.riverSpeed}=${v2Up}`,
            thresholdStart: 0,
            thresholdEnd: 0.35,
          },
          {
            index: 2,
            title: 'Yaxınlaşma sürəti (çay ixtisar olur)',
            explanation: 'Sürətləri topladıqda +c və -c bir-birini sıfırlayır.',
            formula: `v_yaxın = (${p.boatSpeed} + ${p.riverSpeed}) + (${p.boat2Speed} - ${p.riverSpeed}) = ${vRel} km/saat`,
            thresholdStart: 0.35,
            thresholdEnd: 0.7,
          },
          {
            index: 3,
            title: 'Görüşmə anı',
            explanation: 'Məsafə yaxınlaşma sürətinə bölünür.',
            formula: `t = ${p.distance} / ${vRel} = ${formatNum(tMeet, 2)} saat`,
            thresholdStart: 0.7,
            thresholdEnd: 1,
          },
        ],
      },
    };
  }

  // round-trip
  if (!canGoUpstream) {
    return {
      vDown,
      vUp,
      tDown: p.distance / vDown,
      tUp: 0,
      tTotal: 1,
      canGoUpstream: false,
      solution: {
        isValid: false,
        warningMessage: 'Qayıtmaq üçün qayığın sürəti çayın sürətindən böyük olmalıdır (v_qayıq > v_çay).',
        finalAnswerLabel: 'Nəticə',
        finalAnswerValue: 'Geri qayıda bilmir',
        keyInsight: 'Axına qarşı qayıtmaq üçün v_qayıq > v_çay olmalıdır.',
        steps: [],
      },
    };
  }

  const tDown = p.distance / vDown;
  const tUp = p.distance / vUp;
  const tTotal = tDown + tUp;
  const vAvg = (2 * p.distance) / tTotal;

  return {
    vDown,
    vUp,
    tDown,
    tUp,
    tTotal,
    canGoUpstream: true,
    solution: {
      isValid: true,
      finalAnswerLabel: 'Ümumi gediş-gəliş vaxtı',
      finalAnswerValue: `${formatHours(tTotal)} (Orta: ${formatNum(vAvg, 1)} km/s)`,
      keyInsight:
        'Gediş və gəlişdə orta sürət adi ədədi orta (v_qayıq) deyil, həmişə ondan kiçik olur!',
      steps: [
        {
          index: 1,
          title: 'Gediş (Axın ilə)',
          explanation: `A-dan B-yə gedərkən sürətlər toplanır: ${vDown} km/saat.`,
          formula: `t_gediş = ${p.distance} / (${p.boatSpeed} + ${p.riverSpeed}) = ${formatNum(tDown, 2)} saat`,
          thresholdStart: 0,
          thresholdEnd: 0.42,
        },
        {
          index: 2,
          title: 'Qayıdış (Axına qarşı)',
          explanation: `B-dən A-ya qayıdarkən sürət azalır: ${vUp} km/saat.`,
          formula: `t_gəliş = ${p.distance} / (${p.boatSpeed} - ${p.riverSpeed}) = ${formatNum(tUp, 2)} saat`,
          thresholdStart: 0.42,
          thresholdEnd: 0.8,
        },
        {
          index: 3,
          title: 'Ümumi vaxt və orta sürət',
          explanation: 'İki mərhələnin vaxtları toplanır.',
          formula: `T = ${formatNum(tDown, 2)} + ${formatNum(tUp, 2)} = ${formatNum(tTotal, 2)} saat`,
          thresholdStart: 0.8,
          thresholdEnd: 1,
        },
      ],
    },
  };
}

export interface VennComputed {
  solution: ComputedSolution;
  unionCount: number;
  bothAB: number;
  onlyA: number;
  onlyB: number;
  totalComputed: number;
}

export function computeVenn(p: VennParams): VennComputed {
  if (p.setsCount === 2) {
    const unionCount = p.totalU - p.neither;
    const bothAB = p.countA + p.countB - unionCount;
    const onlyA = p.countA - bothAB;
    const onlyB = p.countB - bothAB;

    const isValid =
      p.neither <= p.totalU &&
      bothAB >= 0 &&
      onlyA >= 0 &&
      onlyB >= 0 &&
      p.countA <= unionCount &&
      p.countB <= unionCount;

    if (!isValid) {
      return {
        unionCount,
        bothAB,
        onlyA,
        onlyB,
        totalComputed: p.totalU,
        solution: {
          isValid: false,
          warningMessage:
            bothAB < 0
              ? `|A| + |B| (${p.countA + p.countB}) birləşmədən (${unionCount}) kiçik ola bilməz!`
              : 'Çoxluq ölçüləri ümumi saya uyğun gəlmir (yalnız A və ya yalnız B mənfi alınıb).',
          finalAnswerLabel: 'Kəsişmə (A ∩ B)',
          finalAnswerValue: 'Uyğunsuz verilənlər',
          keyInsight: '|A ∪ B| = |A| + |B| - |A ∩ B| şərti ödənməlidir.',
          steps: [],
        },
      };
    }

    return {
      unionCount,
      bothAB,
      onlyA,
      onlyB,
      totalComputed: p.totalU,
      solution: {
        isValid: true,
        finalAnswerLabel: 'Hər iki qrupda olanlar (A ∩ B)',
        finalAnswerValue: `${bothAB} nəfər (Yalnız A: ${onlyA}, Yalnız B: ${onlyB})`,
        keyInsight:
          '|A| və |B| toplananda kəsişmə (A ∩ B) iki dəfə sayılır; artıq qalan hissə məhz ortadakı kəsişmədir!',
        steps: [
          {
            index: 1,
            title: 'Kənar elementləri ayırırıq',
            explanation: `Ümumi ${p.totalU} nəfərdən heç birinə aid olmayan ${p.neither} nəfəri çıxırıq.`,
            formula: `|A ∪ B| = ${p.totalU} - ${p.neither} = ${unionCount}`,
            thresholdStart: 0,
            thresholdEnd: 0.28,
          },
          {
            index: 2,
            title: 'İkiqat sayılan kəsişməni tapırıq',
            explanation: `A və B-nin cəmi (${p.countA} + ${p.countB} = ${p.countA + p.countB}) birləşmədən nə qədər böyükdürsə, ortaq say odur.`,
            formula: `|A ∩ B| = (${p.countA} + ${p.countB}) - ${unionCount} = ${bothAB}`,
            thresholdStart: 0.28,
            thresholdEnd: 0.65,
          },
          {
            index: 3,
            title: 'Yalnız A və Yalnız B hissələri',
            explanation: 'Ümumi A və B-dən ortaq hissəni çıxaraq təmiz sahələri alırıq.',
            formula: `Yalnız A = ${p.countA} - ${bothAB} = ${onlyA} | Yalnız B = ${p.countB} - ${bothAB} = ${onlyB}`,
            thresholdStart: 0.65,
            thresholdEnd: 1,
          },
        ],
      },
    };
  }

  // 3-set mode
  const total3 =
    p.onlyA3 + p.onlyB3 + p.onlyC3 + p.abOnly3 + p.acOnly3 + p.bcOnly3 + p.abc3 + p.neither3;
  const totalA = p.onlyA3 + p.abOnly3 + p.acOnly3 + p.abc3;
  const totalB = p.onlyB3 + p.abOnly3 + p.bcOnly3 + p.abc3;
  const totalC = p.onlyC3 + p.acOnly3 + p.bcOnly3 + p.abc3;
  const union3 = total3 - p.neither3;

  return {
    unionCount: union3,
    bothAB: p.abOnly3 + p.abc3,
    onlyA: p.onlyA3,
    onlyB: p.onlyB3,
    totalComputed: total3,
    solution: {
      isValid: true,
      finalAnswerLabel: 'Ümumi element sayı və bölgü',
      finalAnswerValue: `${total3} nəfər (Birləşmə: ${union3}, Orta üçlük: ${p.abc3})`,
      keyInsight:
        '3 çoxluqlu Eyler-Venn diaqramında məsələni həmişə ən içəridən — üçünün kəsişməsindən (A ∩ B ∩ C) başlayıb çölə doğru doldururuq.',
      steps: [
        {
          index: 1,
          title: 'Mərkəzdən başlayırıq (A ∩ B ∩ C)',
          explanation: `Hər üç qrupa daxil olan mərkəzi hissə: ${p.abc3} nəfər.`,
          formula: `|A ∩ B ∩ C| = ${p.abc3}`,
          thresholdStart: 0,
          thresholdEnd: 0.3,
        },
        {
          index: 2,
          title: 'İkili kəsişmələri təmizləyirik',
          explanation: 'İkili kəsişmələrdən mərkəzi 3-lü kəsişməni çıxaraq yalnız-ikili zonoları alırıq.',
          formula: `AB_yalnız=${p.abOnly3}, AC_yalnız=${p.acOnly3}, BC_yalnız=${p.bcOnly3}`,
          thresholdStart: 0.3,
          thresholdEnd: 0.65,
        },
        {
          index: 3,
          title: 'Tam cəm və tək sahələr',
          explanation: `|A|=${totalA}, |B|=${totalB}, |C|=${totalC}. Bütün 7 bölgə və kənar (${p.neither3}) toplanır.`,
          formula: `Ümumi = ${union3} + ${p.neither3} = ${total3}`,
          thresholdStart: 0.65,
          thresholdEnd: 1,
        },
      ],
    },
  };
}

export const DB_SAMPLE_ROWS: InformaticsDbRow[] = [
  { id: 1, name: 'Aysel', city: 'Bakı', score: 92, age: 19 },
  { id: 2, name: 'Tural', city: 'Gəncə', score: 78, age: 21 },
  { id: 3, name: 'Nigar', city: 'Bakı', score: 85, age: 23 },
  { id: 4, name: 'Rəşad', city: 'Sumqayıt', score: 88, age: 18 },
  { id: 5, name: 'Leyla', city: 'Gəncə', score: 95, age: 20 },
  { id: 6, name: 'Kənan', city: 'Bakı', score: 74, age: 17 },
  { id: 7, name: 'Səbinə', city: 'Sumqayıt', score: 81, age: 22 },
  { id: 8, name: 'Orxan', city: 'Bakı', score: 90, age: 20 },
];

export function computeInformatics(p: InformaticsParams): { solution: ComputedSolution } {
  if (p.mode === 'search-2') {
    const bothAB = p.pagesA + p.pagesB - p.pagesUnionAB;
    const onlyA = p.pagesA - bothAB;
    const onlyB = p.pagesB - bothAB;
    const isValid =
      bothAB >= 0 &&
      onlyA >= 0 &&
      onlyB >= 0 &&
      p.pagesUnionAB >= Math.max(p.pagesA, p.pagesB);

    if (!isValid) {
      return {
        solution: {
          isValid: false,
          warningMessage:
            bothAB < 0
              ? `${p.termA} + ${p.termB} (${p.pagesA + p.pagesB}) birləşmədən (${p.pagesUnionAB}) kiçik ola bilməz!`
              : 'Birləşmə (A | B) ayrı-ayrı sorğulardan kiçik ola bilməz.',
          finalAnswerLabel: `${p.termA} & ${p.termB}`,
          finalAnswerValue: 'Uyğunsuz verilənlər',
          keyInsight: '|A | B| = |A| + |B| − |A & B| əlaqəsi ödənməlidir.',
          steps: [],
        },
      };
    }

    return {
      solution: {
        isValid: true,
        finalAnswerLabel: `"${p.termA} & ${p.termB}" sorğusunun nəticəsi`,
        finalAnswerValue: `${bothAB} min səhifə`,
        keyInsight:
          'İnformatikada VƏ YA (|) çoxluqların birləşməsini (∪), VƏ (&) isə onların kəsişməsini (∩) bildirir. Buna görə |A & B| = |A| + |B| − |A | B|.',
        steps: [
          {
            index: 1,
            title: 'Ayrı-ayrı sorğuların cəmi',
            explanation: `Hər iki açar sözün tapdığı səhifə sayları toplanır.`,
            formula: `|${p.termA}| + |${p.termB}| = ${p.pagesA} + ${p.pagesB} = ${p.pagesA + p.pagesB} min`,
            thresholdStart: 0,
            thresholdEnd: 0.32,
          },
          {
            index: 2,
            title: 'Kəsişmənin (VƏ / &) tapılması',
            explanation: 'Cəmdən VƏ YA (|) birləşməsini çıxaraq ortaq səhifələri alırıq.',
            formula: `${p.termA} & ${p.termB} = ${p.pagesA + p.pagesB} − ${p.pagesUnionAB} = ${bothAB} min`,
            thresholdStart: 0.32,
            thresholdEnd: 0.68,
          },
          {
            index: 3,
            title: 'Təmiz sahələrin yoxlanması',
            explanation: 'Yalnız bir söz olan səhifələr yoxlanılır.',
            formula: `Yalnız ${p.termA} = ${onlyA} | Yalnız ${p.termB} = ${onlyB} | Cəm = ${onlyA + bothAB + onlyB}`,
            thresholdStart: 0.68,
            thresholdEnd: 1,
          },
        ],
      },
    };
  }

  if (p.mode === 'search-3') {
    const valid = p.pagesABC <= Math.min(p.pagesAB, p.pagesAC);
    const totalRes = p.pagesAB + p.pagesAC - p.pagesABC;

    if (!valid) {
      return {
        solution: {
          isValid: false,
          warningMessage: `Üçlü kəsişmə (${p.pagesABC}) ikili kəsişmələrdən böyük ola bilməz!`,
          finalAnswerLabel: 'Nəticə',
          finalAnswerValue: 'Uyğunsuz verilənlər',
          keyInsight: 'A & B & C həmişə A & B və A & C-nin alt çoxluğudur.',
          steps: [],
        },
      };
    }

    return {
      solution: {
        isValid: true,
        finalAnswerLabel: `${p.termA} & (${p.termB} | ${p.termC}) nəticəsi`,
        finalAnswerValue: `${totalRes} min səhifə`,
        keyInsight:
          'Paylama qanununa görə A & (B | C) = (A & B) | (A & C). İkili kəsişmələri toplayanda mərkəz (A & B & C) iki dəfə sayıldığı üçün 1 dəfə çıxılır.',
        steps: [
          {
            index: 1,
            title: 'Paylama qanununun tətbiqi',
            explanation: 'Mötərizə açılır və sorğu iki kəsişmənin birləşməsinə gətirilir.',
            formula: `${p.termA} & (${p.termB} | ${p.termC}) = (${p.termA} & ${p.termB}) | (${p.termA} & ${p.termC})`,
            thresholdStart: 0,
            thresholdEnd: 0.32,
          },
          {
            index: 2,
            title: 'Daxiletmə–çıxarma düsturu',
            explanation: `İki kəsişmə toplanır və mərkəzdəki üçlü kəsişmə (${p.pagesABC}) çıxılır.`,
            formula: `N = ${p.pagesAB} + ${p.pagesAC} − ${p.pagesABC}`,
            thresholdStart: 0.32,
            thresholdEnd: 0.68,
          },
          {
            index: 3,
            title: 'Yekun səhifə sayı',
            explanation: 'Üç rənglənmiş zonanın cəmi yekun nəticəni verir.',
            formula: `N = (${p.pagesAB - p.pagesABC}) + ${p.pagesABC} + (${p.pagesAC - p.pagesABC}) = ${totalRes} min`,
            thresholdStart: 0.68,
            thresholdEnd: 1,
          },
        ],
      },
    };
  }

  // db-table mode
  const matched = DB_SAMPLE_ROWS.filter((row) => {
    const cond1 = row.score >= p.minScore;
    const cityMatches = p.cityFilter === 'Hamısı' ? true : row.city === p.cityFilter;
    const cond2 = p.negateCity ? !cityMatches : cityMatches;
    const cond3 = row.age <= p.maxAge;
    const rightCond = p.cityFilter === 'Hamısı' ? cond3 : cond2 && cond3;
    return p.logicOp === 'AND' ? cond1 && rightCond : cond1 || rightCond;
  });

  const rightExpr =
    p.cityFilter === 'Hamısı'
      ? `Yaş ≤ ${p.maxAge}`
      : `${p.negateCity ? 'DEYİL ' : ''}Şəhər="${p.cityFilter}" VƏ Yaş≤${p.maxAge}`;

  return {
    solution: {
      isValid: true,
      finalAnswerLabel: 'Sorğunu ödəyən yazılar',
      finalAnswerValue: `${matched.length} yazı (${matched.map((m) => m.name).join(', ') || 'Heç biri'})`,
      keyInsight:
        p.logicOp === 'AND'
          ? 'VƏ (AND) operatoru hər iki tərəfin EYNİ ANDA Doğru olmasını tələb edir (kəsişmə).'
          : 'VƏ YA (OR) operatorunda şərtlərdən ƏN AZI BİRİNİN Doğru olması kifayətdir (birləşmə).',
      steps: [
        {
          index: 1,
          title: 'Sol şərt yoxlanır (Şərt 1)',
          explanation: `Hər sətirdə Bal ≥ ${p.minScore} şərtinin Doğru və ya Yalan olduğu tapılır.`,
          formula: `Şərt 1: Bal ≥ ${p.minScore}`,
          thresholdStart: 0,
          thresholdEnd: 0.33,
        },
        {
          index: 2,
          title: 'Sağ şərt yoxlanır (Şərt 2)',
          explanation: `Şəhər və yaş şərtləri hər yazı üçün hesablanır.`,
          formula: `Şərt 2: ${rightExpr}`,
          thresholdStart: 0.33,
          thresholdEnd: 0.66,
        },
        {
          index: 3,
          title: `Məntiqi bağlayıcı: ${p.logicOp === 'AND' ? 'VƏ (AND)' : 'VƏ YA (OR)'}`,
          explanation: `Yoxlanan 8 yazıdan ${matched.length} ədədi yekun məntiqi ifadəni ödəyir.`,
          formula: `(Şərt 1) ${p.logicOp} (Şərt 2) ⇒ ${matched.length} yazı`,
          thresholdStart: 0.66,
          thresholdEnd: 1,
        },
      ],
    },
  };
}

export function getSolutionForConfig(cfg: TopicParams): ComputedSolution {
  switch (cfg.topic) {
    case 'work-pool':
      return computeWorkPool(cfg.params).solution;
    case 'percentage':
      return computePercentage(cfg.params);
    case 'age':
      return computeAge(cfg.params);
    case 'river-boat':
      return computeRiverBoat(cfg.params).solution;
    case 'venn':
      return computeVenn(cfg.params).solution;
    case 'informatics':
      return computeInformatics(cfg.params).solution;
  }
}
