/** 프로젝트 키워드 문장 → 태그 변환 사전(F-63) */
import { ALL_TAGS } from "@/modules/catalog/tags";

const SYNONYMS: Record<string, string[]> = {
  픽셀아트: ["픽셀", "도트", "pixel", "8비트", "16비트"],
  로그라이크: ["로그라이크", "로그라이트", "roguelike", "roguelite"],
  덱빌딩: ["덱빌딩", "덱 빌딩", "deckbuilding", "deck"],
  카드: ["카드", "card"],
  소울라이크: ["소울라이크", "soulslike", "고난이도 액션"],
  메트로배니아: ["메트로배니아", "metroidvania"],
  오픈월드: ["오픈월드", "open world", "오픈 월드"],
  플랫포머: ["플랫포머", "점프", "platformer"],
  퍼즐: ["퍼즐", "puzzle"],
  샌드박스: ["샌드박스", "sandbox"],
  건설: ["건설", "건축", "크래프팅"],
  생존: ["생존", "서바이벌", "survival"],
  자동화: ["자동화", "공장", "factory"],
  농장경영: ["농장", "농사", "farming"],
  경영: ["경영", "타이쿤", "매니지먼트"],
  턴제: ["턴제", "turn-based", "턴 기반"],
  실시간전략: ["rts", "실시간 전략", "실시간전략"],
  핵앤슬래시: ["핵앤슬래시", "핵 앤 슬래시", "hack"],
  리듬: ["리듬", "음악", "rhythm"],
  레이싱: ["레이싱", "레이스", "racing", "카트"],
  협동: ["협동", "코옵", "co-op", "coop"],
  PvP: ["pvp", "대전", "경쟁"],
  배틀로얄: ["배틀로얄", "배틀 로얄", "battle royale"],
  스토리중심: ["스토리", "서사", "내러티브", "narrative"],
  탐험: ["탐험", "탐사", "exploration"],
  호러: [],
  핸드드로잉: ["손그림", "핸드드로잉", "hand-drawn", "수채화"],
  카툰: ["카툰", "귀여운", "cartoon"],
  실사풍: ["실사", "리얼", "realistic"],
  애니메이션풍: ["애니", "anime", "애니메이션"],
  로우폴리: ["로우폴리", "low poly", "lowpoly"],
  미니멀: ["미니멀", "minimal", "심플"],
  복셀: ["복셀", "voxel", "블록"],
  "1인칭": ["1인칭", "fps 시점", "first-person"],
  "3인칭": ["3인칭", "third-person"],
  탑다운: ["탑다운", "top-down", "위에서"],
  사이드뷰: ["사이드뷰", "횡스크롤", "2d 횡", "side-scroll"],
  쿼터뷰: ["쿼터뷰", "아이소메트릭", "isometric"],
  부분유료: ["부분유료", "f2p", "무료", "free-to-play"],
  패키지: ["패키지", "유료", "premium"],
  자동전투: ["자동전투", "자동 전투", "auto battle", "뱀서"],
  MMORPG: ["mmorpg", "mmo"],
  FPS: ["fps", "슈터", "총"],
  MOBA: ["moba", "aos"],
};

export function keywordsToTags(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const tag of ALL_TAGS) {
    const words = [tag.toLowerCase(), ...(SYNONYMS[tag] ?? []).map((w) => w.toLowerCase())];
    if (words.some((w) => w && lower.includes(w))) found.add(tag);
  }
  return [...found];
}
