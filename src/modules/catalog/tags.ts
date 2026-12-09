/** 레퍼런스 탐색용 태그 사전(F-61). 태그 → 분류 */
export const TAG_CATEGORIES = {
  메커닉: [
    "오픈월드", "소울라이크", "메트로배니아", "로그라이크", "덱빌딩", "카드", "턴제", "실시간전략",
    "핵앤슬래시", "플랫포머", "퍼즐", "물리퍼즐", "샌드박스", "건설", "생존", "자동화", "농장경영",
    "생활시뮬레이션", "경영", "파밍", "리듬", "레이싱", "스포츠", "배틀로얄", "FPS", "TPS", "MOBA",
    "MMORPG", "소셜추리", "파티", "협동", "PvP", "스토리중심", "탐험", "자동전투",
  ],
  아트스타일: ["픽셀아트", "핸드드로잉", "카툰", "실사풍", "애니메이션풍", "셀셰이딩", "로우폴리", "미니멀", "복셀"],
  시점: ["1인칭", "3인칭", "탑다운", "사이드뷰", "쿼터뷰"],
  수익모델: ["패키지", "부분유료", "가챠"],
} as const;

export type TagCategory = keyof typeof TAG_CATEGORIES;
export const ALL_TAGS: string[] = Object.values(TAG_CATEGORIES).flat();

export function categoryOf(tag: string): TagCategory | undefined {
  return (Object.keys(TAG_CATEGORIES) as TagCategory[]).find((c) =>
    (TAG_CATEGORIES[c] as readonly string[]).includes(tag),
  );
}
