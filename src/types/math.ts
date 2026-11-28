export type TopicId = 'work-pool' | 'percentage' | 'age' | 'river-boat' | 'venn' | 'informatics';

export type DifficultyLevel = 'Asan' | 'Orta' | 'Çətin';

export interface WorkPoolParams {
  subtype: 'pool' | 'workers';
  rateA: number;
  rateB: number;
  isBDrain: boolean;
  rateC: number; // 0 means disabled
  isCDrain: boolean;
  delayB: number;
  capacity: number; // liters or work units
}

export interface PercentageParams {
  mode: 'sequential' | 'mixture' | 'reverse';
  initialValue: number;
  pct1: number;
  pct2: number;
  // mixture fields
  mass1: number;
  conc1: number;
  mass2: number;
  conc2: number;
  // reverse field
  finalValue: number;
}

export interface AgeParams {
  personAName: string;
  personBName: string;
  personCName?: string;
  ageA: number;
  ageB: number;
  ageC: number; // 0 means 2-person problem
  shiftYears: number; // negative = past, positive = future
}

export interface RiverBoatParams {
  mode: 'round-trip' | 'downstream' | 'upstream' | 'two-boats';
  distance: number;
  boatSpeed: number;
  riverSpeed: number;
  boat2Speed: number;
}

export interface VennParams {
  setsCount: 2 | 3;
  labelA: string;
  labelB: string;
  labelC: string;
  totalU: number;
  // 2-set parameters (user adjusts U, |A|, |B|, neither)
  countA: number;
  countB: number;
  neither: number;
  // 3-set exact regions (used when setsCount === 3)
  onlyA3: number;
  onlyB3: number;
  onlyC3: number;
  abOnly3: number;
  acOnly3: number;
  bcOnly3: number;
  abc3: number;
  neither3: number;
}

export interface InformaticsDbRow {
  id: number;
  name: string;
  city: string;
  score: number;
  age: number;
}

export interface InformaticsParams {
  mode: 'search-2' | 'search-3' | 'db-table';
  // 2-term search query: given A, B, and A|B (or A&B) in thousands
  termA: string;
  termB: string;
  termC: string;
  pagesA: number; // in thousands
  pagesB: number;
  pagesUnionAB: number;
  // 3-term search query (e.g. A & (B | C) = (A&B) + (A&C) - (A&B&C))
  pagesAB: number;
  pagesAC: number;
  pagesABC: number;
  // DB table query parameters
  logicOp: 'AND' | 'OR';
  minScore: number;
  cityFilter: 'Hamısı' | 'Bakı' | 'Gəncə' | 'Sumqayıt';
  maxAge: number;
  negateCity: boolean;
}

export type TopicParams =
  | { topic: 'work-pool'; params: WorkPoolParams }
  | { topic: 'percentage'; params: PercentageParams }
  | { topic: 'age'; params: AgeParams }
  | { topic: 'river-boat'; params: RiverBoatParams }
  | { topic: 'venn'; params: VennParams }
  | { topic: 'informatics'; params: InformaticsParams };

export interface ProblemPreset {
  id: string;
  topic: TopicId;
  title: string;
  difficulty: DifficultyLevel;
  statement: string;
  tip: string;
  config: TopicParams;
}

export interface SolutionStep {
  index: number;
  title: string;
  explanation: string;
  formula: string;
  thresholdStart: number; // 0..1 progress range
  thresholdEnd: number;
}

export interface ComputedSolution {
  isValid: boolean;
  warningMessage?: string;
  finalAnswerLabel: string;
  finalAnswerValue: string;
  keyInsight: string;
  steps: SolutionStep[];
}

export interface QuizQuestion {
  id: string;
  topic: TopicId;
  difficulty: DifficultyLevel;
  question: string;
  options: string[];
  correctIndex: number;
  shortProof: string;
  presetToExplain: TopicParams;
}
