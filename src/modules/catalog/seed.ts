/** 게임 시드 데이터(48개). 외부 게임 DB API(F-21) 연동 전 MVP용 카탈로그. 표지 이미지는 저장하지 않는다(C-02). */
import type { Db } from "@/lib/db";

export interface SeedGame { slug: string; title: string; titleKo: string; genre: string; platforms: string; year: number; tags: string; dna: number[]; popularity: number }

export const SEED_GAMES: SeedGame[] = [
  {"slug": "zelda-botw", "title": "The Legend of Zelda: Breath of the Wild", "titleKo": "젤다의 전설 브레스 오브 더 와일드", "genre": "액션 어드벤처", "platforms": "Switch", "year": 2017, "tags": "오픈월드,탐험,물리퍼즐,3인칭,셀셰이딩,패키지", "dna": [10, 6, 5, 1, 6, 1], "popularity": 98},
  {"slug": "elden-ring", "title": "Elden Ring", "titleKo": "엘든 링", "genre": "액션 RPG", "platforms": "PC,PS,Xbox", "year": 2022, "tags": "오픈월드,소울라이크,탐험,3인칭,실사풍,패키지", "dna": [9, 10, 5, 3, 2, 3], "popularity": 99},
  {"slug": "dark-souls-3", "title": "Dark Souls III", "titleKo": "다크 소울 3", "genre": "액션 RPG", "platforms": "PC,PS,Xbox", "year": 2016, "tags": "소울라이크,3인칭,실사풍,패키지", "dna": [6, 10, 5, 3, 1, 2], "popularity": 85},
  {"slug": "hollow-knight", "title": "Hollow Knight", "titleKo": "할로우 나이트", "genre": "액션 어드벤처", "platforms": "PC,Switch,PS,Xbox", "year": 2017, "tags": "메트로배니아,플랫포머,탐험,사이드뷰,핸드드로잉,패키지", "dna": [8, 9, 5, 0, 0, 0], "popularity": 92},
  {"slug": "hades", "title": "Hades", "titleKo": "하데스", "genre": "로그라이크 액션", "platforms": "PC,Switch,PS,Xbox", "year": 2020, "tags": "로그라이크,핵앤슬래시,스토리중심,탑다운,핸드드로잉,패키지", "dna": [3, 8, 7, 0, 1, 0], "popularity": 93},
  {"slug": "slay-the-spire", "title": "Slay the Spire", "titleKo": "슬레이 더 스파이어", "genre": "덱빌딩", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2019, "tags": "로그라이크,덱빌딩,카드,턴제,사이드뷰,카툰,패키지", "dna": [3, 8, 1, 0, 4, 0], "popularity": 88},
  {"slug": "balatro", "title": "Balatro", "titleKo": "발라트로", "genre": "덱빌딩", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2024, "tags": "로그라이크,덱빌딩,카드,픽셀아트,패키지", "dna": [2, 7, 0, 0, 5, 0], "popularity": 90},
  {"slug": "stardew-valley", "title": "Stardew Valley", "titleKo": "스타듀 밸리", "genre": "농장 시뮬레이션", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2016, "tags": "농장경영,생활시뮬레이션,협동,탑다운,픽셀아트,패키지", "dna": [5, 1, 5, 0, 8, 6], "popularity": 96},
  {"slug": "minecraft", "title": "Minecraft", "titleKo": "마인크래프트", "genre": "샌드박스", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2011, "tags": "샌드박스,건설,생존,탐험,협동,1인칭,복셀,패키지", "dna": [9, 3, 1, 2, 10, 8], "popularity": 100},
  {"slug": "terraria", "title": "Terraria", "titleKo": "테라리아", "genre": "샌드박스", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2011, "tags": "샌드박스,건설,생존,탐험,협동,사이드뷰,픽셀아트,패키지", "dna": [8, 6, 1, 1, 9, 6], "popularity": 89},
  {"slug": "undertale", "title": "Undertale", "titleKo": "언더테일", "genre": "RPG", "platforms": "PC,Switch,PS", "year": 2015, "tags": "턴제,스토리중심,탑다운,픽셀아트,패키지", "dna": [3, 4, 10, 0, 0, 0], "popularity": 87},
  {"slug": "disco-elysium", "title": "Disco Elysium", "titleKo": "디스코 엘리시움", "genre": "RPG", "platforms": "PC,Switch,PS,Xbox", "year": 2019, "tags": "스토리중심,탐험,쿼터뷰,핸드드로잉,패키지", "dna": [5, 2, 10, 0, 1, 0], "popularity": 84},
  {"slug": "witcher-3", "title": "The Witcher 3: Wild Hunt", "titleKo": "더 위쳐 3: 와일드 헌트", "genre": "RPG", "platforms": "PC,Switch,PS,Xbox", "year": 2015, "tags": "오픈월드,스토리중심,탐험,3인칭,실사풍,패키지", "dna": [9, 5, 9, 0, 1, 0], "popularity": 95},
  {"slug": "rdr2", "title": "Red Dead Redemption 2", "titleKo": "레드 데드 리뎀션 2", "genre": "액션 어드벤처", "platforms": "PC,PS,Xbox", "year": 2018, "tags": "오픈월드,스토리중심,탐험,3인칭,실사풍,패키지", "dna": [9, 3, 10, 2, 1, 3], "popularity": 94},
  {"slug": "tlou", "title": "The Last of Us Part I", "titleKo": "더 라스트 오브 어스 파트 I", "genre": "액션 어드벤처", "platforms": "PC,PS", "year": 2022, "tags": "스토리중심,생존,3인칭,실사풍,패키지", "dna": [4, 5, 10, 0, 0, 0], "popularity": 91},
  {"slug": "persona-5-royal", "title": "Persona 5 Royal", "titleKo": "페르소나 5 더 로열", "genre": "JRPG", "platforms": "PC,Switch,PS,Xbox", "year": 2019, "tags": "턴제,스토리중심,3인칭,애니메이션풍,패키지", "dna": [4, 4, 9, 0, 1, 3], "popularity": 88},
  {"slug": "ff7-remake", "title": "Final Fantasy VII Remake", "titleKo": "파이널 판타지 VII 리메이크", "genre": "JRPG", "platforms": "PC,PS", "year": 2020, "tags": "스토리중심,핵앤슬래시,3인칭,실사풍,패키지", "dna": [5, 4, 9, 0, 0, 0], "popularity": 83},
  {"slug": "lol", "title": "League of Legends", "titleKo": "리그 오브 레전드", "genre": "MOBA", "platforms": "PC", "year": 2009, "tags": "MOBA,PvP,쿼터뷰,카툰,부분유료", "dna": [1, 7, 1, 10, 1, 8], "popularity": 97},
  {"slug": "valorant", "title": "VALORANT", "titleKo": "발로란트", "genre": "FPS", "platforms": "PC", "year": 2020, "tags": "FPS,PvP,1인칭,카툰,부분유료", "dna": [0, 8, 1, 10, 0, 7], "popularity": 90},
  {"slug": "overwatch-2", "title": "Overwatch 2", "titleKo": "오버워치 2", "genre": "FPS", "platforms": "PC,Switch,PS,Xbox", "year": 2022, "tags": "FPS,PvP,협동,1인칭,카툰,부분유료", "dna": [0, 6, 2, 9, 0, 8], "popularity": 86},
  {"slug": "pubg", "title": "PUBG: BATTLEGROUNDS", "titleKo": "배틀그라운드", "genre": "배틀로얄", "platforms": "PC,PS,Xbox", "year": 2017, "tags": "배틀로얄,PvP,생존,3인칭,실사풍,부분유료", "dna": [4, 7, 0, 10, 0, 6], "popularity": 89},
  {"slug": "fortnite", "title": "Fortnite", "titleKo": "포트나이트", "genre": "배틀로얄", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2017, "tags": "배틀로얄,PvP,건설,3인칭,카툰,부분유료", "dna": [3, 6, 1, 9, 6, 8], "popularity": 90},
  {"slug": "rocket-league", "title": "Rocket League", "titleKo": "로켓 리그", "genre": "스포츠", "platforms": "PC,Switch,PS,Xbox", "year": 2015, "tags": "스포츠,레이싱,PvP,3인칭,카툰,부분유료", "dna": [0, 7, 0, 10, 1, 7], "popularity": 82},
  {"slug": "starcraft-remastered", "title": "StarCraft: Remastered", "titleKo": "스타크래프트: 리마스터", "genre": "전략", "platforms": "PC", "year": 2017, "tags": "실시간전략,PvP,스토리중심,쿼터뷰,픽셀아트,패키지", "dna": [2, 8, 5, 9, 3, 5], "popularity": 86},
  {"slug": "civilization-6", "title": "Sid Meier's Civilization VI", "titleKo": "문명 VI", "genre": "전략", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2016, "tags": "턴제,경영,건설,쿼터뷰,카툰,패키지", "dna": [7, 6, 3, 6, 7, 3], "popularity": 85},
  {"slug": "cities-skylines", "title": "Cities: Skylines", "titleKo": "시티즈: 스카이라인", "genre": "시뮬레이션", "platforms": "PC,PS,Xbox,Switch", "year": 2015, "tags": "건설,경영,샌드박스,쿼터뷰,실사풍,패키지", "dna": [3, 2, 0, 0, 10, 1], "popularity": 80},
  {"slug": "factorio", "title": "Factorio", "titleKo": "팩토리오", "genre": "자동화", "platforms": "PC,Switch", "year": 2020, "tags": "자동화,건설,샌드박스,생존,탑다운,패키지", "dna": [6, 7, 0, 0, 10, 4], "popularity": 88},
  {"slug": "animal-crossing", "title": "Animal Crossing: New Horizons", "titleKo": "모여봐요 동물의 숲", "genre": "생활 시뮬레이션", "platforms": "Switch", "year": 2020, "tags": "생활시뮬레이션,협동,3인칭,카툰,패키지", "dna": [5, 0, 3, 0, 9, 9], "popularity": 93},
  {"slug": "mario-kart-8", "title": "Mario Kart 8 Deluxe", "titleKo": "마리오 카트 8 디럭스", "genre": "레이싱", "platforms": "Switch", "year": 2017, "tags": "레이싱,파티,PvP,3인칭,카툰,패키지", "dna": [1, 4, 0, 8, 1, 9], "popularity": 92},
  {"slug": "splatoon-3", "title": "Splatoon 3", "titleKo": "스플래툰 3", "genre": "TPS", "platforms": "Switch", "year": 2022, "tags": "TPS,PvP,협동,3인칭,카툰,패키지", "dna": [1, 5, 2, 9, 2, 8], "popularity": 84},
  {"slug": "monster-hunter-world", "title": "Monster Hunter: World", "titleKo": "몬스터 헌터: 월드", "genre": "액션 RPG", "platforms": "PC,PS,Xbox", "year": 2018, "tags": "파밍,협동,핵앤슬래시,3인칭,실사풍,패키지", "dna": [6, 9, 3, 2, 3, 8], "popularity": 88},
  {"slug": "it-takes-two", "title": "It Takes Two", "titleKo": "잇 테이크 투", "genre": "협동 어드벤처", "platforms": "PC,PS,Xbox,Switch", "year": 2021, "tags": "협동,플랫포머,스토리중심,3인칭,카툰,패키지", "dna": [5, 4, 8, 0, 2, 10], "popularity": 91},
  {"slug": "among-us", "title": "Among Us", "titleKo": "어몽 어스", "genre": "파티", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2018, "tags": "소셜추리,파티,PvP,탑다운,카툰,부분유료", "dna": [0, 2, 1, 6, 0, 10], "popularity": 83},
  {"slug": "celeste", "title": "Celeste", "titleKo": "셀레스트", "genre": "플랫포머", "platforms": "PC,Switch,PS,Xbox", "year": 2018, "tags": "플랫포머,스토리중심,사이드뷰,픽셀아트,패키지", "dna": [3, 10, 7, 0, 0, 0], "popularity": 87},
  {"slug": "cuphead", "title": "Cuphead", "titleKo": "컵헤드", "genre": "플랫포머", "platforms": "PC,Switch,PS,Xbox", "year": 2017, "tags": "플랫포머,협동,사이드뷰,핸드드로잉,패키지", "dna": [2, 10, 1, 1, 0, 4], "popularity": 84},
  {"slug": "portal-2", "title": "Portal 2", "titleKo": "포탈 2", "genre": "퍼즐", "platforms": "PC,PS,Xbox,Switch", "year": 2011, "tags": "퍼즐,물리퍼즐,협동,1인칭,실사풍,패키지", "dna": [4, 6, 6, 0, 3, 5], "popularity": 90},
  {"slug": "outer-wilds", "title": "Outer Wilds", "titleKo": "아우터 와일즈", "genre": "탐험 어드벤처", "platforms": "PC,Switch,PS,Xbox", "year": 2019, "tags": "탐험,퍼즐,스토리중심,1인칭,로우폴리,패키지", "dna": [10, 3, 9, 0, 0, 0], "popularity": 86},
  {"slug": "journey", "title": "Journey", "titleKo": "저니", "genre": "어드벤처", "platforms": "PC,PS", "year": 2012, "tags": "탐험,협동,3인칭,미니멀,패키지", "dna": [9, 1, 6, 0, 1, 5], "popularity": 80},
  {"slug": "subnautica", "title": "Subnautica", "titleKo": "서브노티카", "genre": "생존 어드벤처", "platforms": "PC,Switch,PS,Xbox", "year": 2018, "tags": "생존,탐험,오픈월드,건설,1인칭,실사풍,패키지", "dna": [10, 5, 5, 0, 6, 1], "popularity": 88},
  {"slug": "genshin-impact", "title": "Genshin Impact", "titleKo": "원신", "genre": "액션 RPG", "platforms": "PC,PS,모바일", "year": 2020, "tags": "오픈월드,탐험,3인칭,애니메이션풍,부분유료,가챠", "dna": [9, 4, 6, 1, 1, 4], "popularity": 92},
  {"slug": "maplestory", "title": "MapleStory", "titleKo": "메이플스토리", "genre": "MMORPG", "platforms": "PC", "year": 2003, "tags": "MMORPG,파밍,사이드뷰,픽셀아트,부분유료", "dna": [5, 4, 2, 4, 2, 9], "popularity": 90},
  {"slug": "lost-ark", "title": "Lost Ark", "titleKo": "로스트아크", "genre": "MMORPG", "platforms": "PC", "year": 2019, "tags": "MMORPG,핵앤슬래시,파밍,쿼터뷰,실사풍,부분유료", "dna": [5, 7, 4, 5, 1, 8], "popularity": 88},
  {"slug": "diablo-4", "title": "Diablo IV", "titleKo": "디아블로 IV", "genre": "액션 RPG", "platforms": "PC,PS,Xbox", "year": 2023, "tags": "핵앤슬래시,파밍,협동,쿼터뷰,실사풍,패키지", "dna": [5, 7, 5, 3, 2, 5], "popularity": 85},
  {"slug": "djmax-respect-v", "title": "DJMAX RESPECT V", "titleKo": "디제이맥스 리스펙트 V", "genre": "리듬", "platforms": "PC,PS,Xbox", "year": 2020, "tags": "리듬,PvP,미니멀,패키지", "dna": [0, 9, 0, 6, 0, 3], "popularity": 80},
  {"slug": "tetris-effect", "title": "Tetris Effect: Connected", "titleKo": "테트리스 이펙트: 커넥티드", "genre": "퍼즐", "platforms": "PC,Switch,PS,Xbox", "year": 2018, "tags": "퍼즐,협동,PvP,미니멀,패키지", "dna": [0, 7, 1, 4, 0, 3], "popularity": 78},
  {"slug": "inside", "title": "INSIDE", "titleKo": "인사이드", "genre": "퍼즐 플랫포머", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2016, "tags": "퍼즐,플랫포머,스토리중심,사이드뷰,미니멀,패키지", "dna": [5, 4, 8, 0, 0, 0], "popularity": 81},
  {"slug": "vampire-survivors", "title": "Vampire Survivors", "titleKo": "뱀파이어 서바이버즈", "genre": "로그라이크", "platforms": "PC,Switch,PS,Xbox,모바일", "year": 2022, "tags": "로그라이크,자동전투,탑다운,픽셀아트,패키지", "dna": [2, 6, 0, 1, 3, 0], "popularity": 86},
  {"slug": "dave-the-diver", "title": "DAVE THE DIVER", "titleKo": "데이브 더 다이버", "genre": "어드벤처", "platforms": "PC,Switch,PS", "year": 2023, "tags": "탐험,경영,스토리중심,사이드뷰,픽셀아트,패키지", "dna": [7, 4, 6, 0, 5, 1], "popularity": 89},
];

const AXIS_KEYS = ["explore", "challenge", "story", "compete", "create", "social"];

/** 게임 테이블이 비어 있을 때만 시드를 넣는다(멱등) */
export async function seedGames(db: Db): Promise<void> {
  const [{ count }] = await db.query<{ count: number | string }>("SELECT COUNT(*)::int AS count FROM games");
  if (Number(count) > 0) return;
  for (const g of SEED_GAMES) {
    const dna = Object.fromEntries(AXIS_KEYS.map((k, i) => [k, g.dna[i]]));
    await db.query(
      `INSERT INTO games (slug, title, title_ko, genre, platforms, release_year, tags, dna, popularity)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9) ON CONFLICT (slug) DO NOTHING`,
      [g.slug, g.title, g.titleKo, g.genre, g.platforms, g.year, g.tags, JSON.stringify(dna), g.popularity],
    );
  }
}
