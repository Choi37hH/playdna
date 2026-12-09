# 플레이DNA (PlayDNA)

게임 취향을 6축 **플레이 DNA**로 분석해 이유와 함께 게임을 추천하고, 리뷰와 **인생작 전시대**로 취향을 나누며, 게임 개발자는 태그로 **레퍼런스**를 찾는 웹서비스입니다.
- 서비스: https://playdna-eight.vercel.app
- 상태 확인: https://playdna-eight.vercel.app/api/health

숭실대학교 소프트웨어공학 최종 과제(요구사항 → UI 설계 → 도메인 모델 → 아키텍처 → 구현·테스트·배포)로 만들었습니다.

## 주요 기능

| 기능군 | 구현한 기능 (요구사항 ID) |
|---|---|
| SS1 회원 관리 | 이메일 가입·로그인(5회 실패 시 10분 잠금), 프로필, 개발자 모드 (F-11~14) |
| SS2 게임 카탈로그 | 게임 48개 시드, 한/영 이름·태그 검색, 비슷한 이름 제안, 상세(평균 별점·인생작 수) (F-22~23) |
| SS3 취향 분석·추천 | 12문항 성향 테스트(이어하기), 별점, 6축 DNA·유형명, 추천 10개+이유, 찜/관심 없음/되돌리기 (F-31~35) |
| SS4 리뷰·커뮤니티 | 리뷰 CRUD(게임당 1개), 스포일러 가림, 최신·인기 피드, 좋아요 (F-41~44) |
| SS5 인생작 전시대 | 슬롯 5개·사연 50자, 순서 변경·테마, 공개/비공개·공유 링크, 인기순·비슷한 취향순 둘러보기 (F-51~54) |
| SS6 개발자 레퍼런스 | 태그 조합 탐색(없으면 태그 빼기 제안), 비슷한 게임, 키워드→태그 추천, 레퍼런스 보드 공유 (F-61~64) |

## 기술 스택

- Frontend·Backend: **Next.js 16 (App Router) + React 19 + TypeScript** — 화면(React)과 REST API(Route Handler)를 한 프로젝트에서
- Database: **PostgreSQL** (운영: Neon, 로컬·테스트: PGlite 내장 PostgreSQL)
- 인증: bcrypt 해시 + 서명된 JWT HttpOnly 쿠키
- 테스트: Vitest + v8 coverage / CI: GitHub Actions / 호스팅: Vercel

## 아키텍처 (Layered)

```
UI 계층        src/app/**/page.tsx, src/app/components   (브라우저에서 실행되는 React 화면)
   │ HTTPS REST/JSON
API 계층       src/app/api/**/route.ts                   (요청 파싱, 로그인 확인, 오류→HTTP 상태)
   │
Service 계층   src/modules/{member,catalog,taste,community,showcase,reference}/service.ts
   │
Data 계층      src/modules/*/repository.ts, src/lib/db.ts (SQL, PostgreSQL 연결)
```

- 의존은 위에서 아래로만, 기능군 간에는 `taste → catalog, showcase`, 나머지 → `catalog` 조회만 사용합니다.
- 추천·DNA·키워드 변환 같은 핵심 규칙은 DB와 무관한 순수 함수(`dna.ts`, `recommender.ts`, `keywords.ts`)로 분리해 단위 테스트합니다.

## 실행

```bash
npm install
npm run dev          # DATABASE_URL 없으면 내장 PGlite로 바로 실행 → http://localhost:3000
npm test             # 회귀 테스트
npm run test:coverage
```

운영 환경 변수: `DATABASE_URL`(또는 `POSTGRES_URL`) — Vercel에서 Neon을 연결하면 자동으로 들어갑니다. `AUTH_SECRET`(선택).
첫 요청 때 테이블 생성과 게임 시드 적재가 자동으로 실행됩니다(멱등).

## 데이터 출처

게임 이름·장르·플랫폼·출시 연도는 공개된 사실 정보를 손으로 정리한 시드 데이터이며, 표지 이미지는 저장하지 않습니다.
태그·6축 DNA 가중치는 이 프로젝트가 정한 값입니다. 외부 게임 DB API(RAWG/IGDB) 연동은 다음 단계 과제입니다.
