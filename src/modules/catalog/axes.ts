/** 플레이 DNA 6축 (F-33) */
export const AXES = ["explore", "challenge", "story", "compete", "create", "social"] as const;
export type Axis = (typeof AXES)[number];
export type AxisScores = Record<Axis, number>;
export const AXIS_LABEL: Record<Axis, string> = {
  explore: "탐험",
  challenge: "도전",
  story: "이야기",
  compete: "경쟁",
  create: "창작",
  social: "교류",
};
export const zeroScores = (): AxisScores => ({ explore: 0, challenge: 0, story: 0, compete: 0, create: 0, social: 0 });
