/**
 * 플레이 DNA 계산(F-33). 규칙 기반(C-03):
 *  설문 점수(60%) + 높게 평가한 게임·인생작 게임의 DNA 가중 평균(40%) → 6축 0~100
 */
import { AXES, AXIS_LABEL, zeroScores, type Axis, type AxisScores } from "@/modules/catalog/axes";
import { QUESTIONS } from "./survey";

export interface DnaInput {
  answers: Record<number, number>; // 문항 번호 → 선택지 index(0~3)
  rated: { dna: AxisScores; score: number }[]; // 별점 1~5
  showcase: { dna: AxisScores }[]; // 인생작
}

/** 설문 축별 최대 가능 점수 */
export function surveyMax(): AxisScores {
  const max = zeroScores();
  for (const q of QUESTIONS) {
    for (const a of AXES) max[a] += Math.max(...q.choices.map((c) => c.weights[a] ?? 0));
  }
  return max;
}

export function surveyScores(answers: Record<number, number>): AxisScores | null {
  const raw = zeroScores();
  let answered = 0;
  for (const q of QUESTIONS) {
    const idx = answers[q.no];
    const c = idx === undefined ? undefined : q.choices[idx];
    if (!c) continue;
    answered++;
    for (const a of AXES) raw[a] += c.weights[a] ?? 0;
  }
  if (answered === 0) return null;
  const max = surveyMax();
  const out = zeroScores();
  for (const a of AXES) out[a] = Math.min(100, (raw[a] / max[a]) * 100 * (QUESTIONS.length / answered) * 0.9 + 5);
  return out;
}

export function gameScores(rated: DnaInput["rated"], showcase: DnaInput["showcase"]): AxisScores | null {
  const acc = zeroScores();
  let total = 0;
  const add = (dna: AxisScores, w: number) => {
    for (const a of AXES) acc[a] += dna[a] * 10 * w;
    total += w;
  };
  for (const r of rated) if (r.score >= 3) add(r.dna, r.score - 2); // 3점=1, 5점=3
  for (const s of showcase) add(s.dna, 3);
  if (total === 0) return null;
  for (const a of AXES) acc[a] /= total;
  return acc;
}

export function computeDna(input: DnaInput): AxisScores {
  const s = surveyScores(input.answers);
  const g = gameScores(input.rated, input.showcase);
  const out = zeroScores();
  for (const a of AXES) {
    const v = s && g ? s[a] * 0.6 + g[a] * 0.4 : (s ?? g)?.[a] ?? 0;
    out[a] = Math.round(Math.max(0, Math.min(100, v)));
  }
  return out;
}

const TYPE_NOUN: Record<Axis, string> = {
  explore: "탐험가", challenge: "도전자", story: "이야기꾼", compete: "승부사", create: "건축가", social: "파티장",
};
const TYPE_ADJ: Record<Axis, string> = {
  explore: "호기심 많은", challenge: "집요한", story: "감성적인", compete: "승부욕 강한", create: "창의적인", social: "다정한",
};

export function topAxes(scores: AxisScores, n = 2): Axis[] {
  return [...AXES].sort((a, b) => scores[b] - scores[a] || AXES.indexOf(a) - AXES.indexOf(b)).slice(0, n);
}

/** 성향 유형명: 2위 축 형용사 + 1위 축 명사 (예: 감성적인 탐험가) */
export function typeName(scores: AxisScores): string {
  if (AXES.every((a) => scores[a] === 0)) return "아직 분석 전";
  const [first, second] = topAxes(scores);
  return `${TYPE_ADJ[second]} ${TYPE_NOUN[first]}`;
}

export function describe(scores: AxisScores): string {
  const [a, b] = topAxes(scores);
  return `${AXIS_LABEL[a]} ${scores[a]} · ${AXIS_LABEL[b]} ${scores[b]}`;
}
