import { describe, expect, it } from "vitest";
import { computeDna, surveyScores, gameScores, typeName, topAxes, describe as describeDna } from "@/modules/taste/dna";
import { QUESTIONS } from "@/modules/taste/survey";
import { AXES, zeroScores } from "@/modules/catalog/axes";

const allFirst = Object.fromEntries(QUESTIONS.map((q) => [q.no, 0]));
/** 문항마다 탐험 점수가 가장 높은 선택지를 고른 응답 */
const explorer = Object.fromEntries(QUESTIONS.map((q) => {
  const best = q.choices.reduce((bi, c, i) => ((c.weights.explore ?? 0) > (q.choices[bi].weights.explore ?? 0) ? i : bi), 0);
  return [q.no, best];
}));

describe("플레이 DNA 계산 (F-33)", () => {
  it("12문항 4지선다 설문이다", () => {
    expect(QUESTIONS).toHaveLength(12);
    QUESTIONS.forEach((q) => expect(q.choices).toHaveLength(4));
  });

  it("모든 축 점수는 0~100 범위의 정수다", () => {
    const s = computeDna({ answers: allFirst, rated: [], showcase: [] });
    for (const a of AXES) {
      expect(Number.isInteger(s[a])).toBe(true);
      expect(s[a]).toBeGreaterThanOrEqual(0);
      expect(s[a]).toBeLessThanOrEqual(100);
    }
  });

  it("탐험 선택지를 많이 고르면 탐험 축이 가장 높다", () => {
    const s = computeDna({ answers: explorer, rated: [], showcase: [] });
    expect(topAxes(s, 1)[0]).toBe("explore");
  });

  it("응답이 없으면 설문 점수는 null", () => {
    expect(surveyScores({})).toBeNull();
  });

  it("잘못된 선택지 번호는 무시한다", () => {
    expect(surveyScores({ 1: 9 })).toBeNull();
  });

  it("2점 이하 별점은 게임 점수에 반영하지 않는다", () => {
    const dna = { ...zeroScores(), compete: 10 };
    expect(gameScores([{ dna, score: 2 }], [])).toBeNull();
    expect(gameScores([{ dna, score: 5 }], [])!.compete).toBe(100);
  });

  it("인생작은 게임 점수에 반영된다", () => {
    const dna = { ...zeroScores(), create: 10 };
    const s = computeDna({ answers: {}, rated: [], showcase: [{ dna }] });
    expect(s.create).toBe(100);
  });

  it("설문 60% + 게임 40%로 합친다", () => {
    const dna = { ...zeroScores(), social: 10 };
    const onlySurvey = computeDna({ answers: explorer, rated: [], showcase: [] });
    const mixed = computeDna({ answers: explorer, rated: [{ dna, score: 5 }], showcase: [] });
    expect(mixed.social).toBeGreaterThan(onlySurvey.social * 0.6);
    expect(mixed.explore).toBeLessThan(onlySurvey.explore);
  });

  it("유형명은 1위 축 명사 + 2위 축 형용사", () => {
    const s = { ...zeroScores(), explore: 90, story: 70 };
    expect(typeName(s)).toBe("감성적인 탐험가");
    expect(describeDna(s)).toBe("탐험 90 · 이야기 70");
    expect(typeName(zeroScores())).toBe("아직 분석 전");
  });
});
