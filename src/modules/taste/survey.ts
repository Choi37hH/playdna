/** 성향 테스트 12문항(F-31). 각 선택지는 6축에 점수를 더한다. */
import type { Axis } from "@/modules/catalog/axes";

export interface Choice { label: string; weights: Partial<Record<Axis, number>> }
export interface Question { no: number; text: string; choices: Choice[] }

export const QUESTIONS: Question[] = [
  { no: 1, text: "새 게임을 켜면 제일 먼저 하는 일은?", choices: [
    { label: "지도 끝까지 가 본다", weights: { explore: 3 } },
    { label: "제일 어려운 난이도를 고른다", weights: { challenge: 3 } },
    { label: "오프닝 컷신을 끝까지 본다", weights: { story: 3 } },
    { label: "친구에게 같이 하자고 연락한다", weights: { social: 3 } },
  ] },
  { no: 2, text: "가장 짜릿한 순간은?", choices: [
    { label: "숨겨진 장소를 발견했을 때", weights: { explore: 3 } },
    { label: "몇십 번 죽은 보스를 잡았을 때", weights: { challenge: 3 } },
    { label: "랭크전에서 이겼을 때", weights: { compete: 3 } },
    { label: "내가 만든 집·기지가 완성됐을 때", weights: { create: 3 } },
  ] },
  { no: 3, text: "게임 속 대사가 길게 나오면?", choices: [
    { label: "한 줄도 안 놓치고 읽는다", weights: { story: 3 } },
    { label: "대충 읽고 다음 목적지로", weights: { explore: 2, challenge: 1 } },
    { label: "스킵하고 전투로", weights: { challenge: 2, compete: 1 } },
    { label: "친구랑 수다 떨며 넘긴다", weights: { social: 3 } },
  ] },
  { no: 4, text: "주말 저녁 2시간, 무엇을 할까?", choices: [
    { label: "친구들과 파티 게임", weights: { social: 3 } },
    { label: "랭크 몇 판", weights: { compete: 3 } },
    { label: "건설·꾸미기 게임", weights: { create: 3 } },
    { label: "스토리 게임 한 챕터", weights: { story: 3 } },
  ] },
  { no: 5, text: "선호하는 난이도는?", choices: [
    { label: "죽으면서 배우는 하드코어", weights: { challenge: 3 } },
    { label: "적당히 긴장감 있는 보통", weights: { challenge: 1, explore: 1, story: 1 } },
    { label: "이야기를 즐길 수 있는 쉬움", weights: { story: 2, explore: 1 } },
    { label: "난이도보다 자유도가 중요", weights: { create: 2, explore: 1 } },
  ] },
  { no: 6, text: "온라인 게임에서 나는?", choices: [
    { label: "길드·클랜 활동이 재미의 절반", weights: { social: 3 } },
    { label: "순위표 상단이 목표", weights: { compete: 3 } },
    { label: "혼자 조용히 하는 게 좋다", weights: { explore: 1, story: 2 } },
    { label: "다른 사람 작품(맵·모드) 구경", weights: { create: 2, social: 1 } },
  ] },
  { no: 7, text: "샌드박스 게임에서 나는?", choices: [
    { label: "거대한 건축물을 짓는다", weights: { create: 3 } },
    { label: "최대한 멀리 탐험한다", weights: { explore: 3 } },
    { label: "효율적인 자동화 공장을 만든다", weights: { create: 2, challenge: 1 } },
    { label: "친구 서버에서 같이 논다", weights: { social: 3 } },
  ] },
  { no: 8, text: "게임을 고를 때 가장 보는 것은?", choices: [
    { label: "세계관과 스토리", weights: { story: 3 } },
    { label: "조작감과 손맛", weights: { challenge: 3 } },
    { label: "같이 할 사람이 있는지", weights: { social: 3 } },
    { label: "e스포츠·경쟁 요소", weights: { compete: 3 } },
  ] },
  { no: 9, text: "패배했을 때 나는?", choices: [
    { label: "이길 때까지 다시", weights: { challenge: 2, compete: 1 } },
    { label: "리플레이를 보며 분석", weights: { compete: 3 } },
    { label: "다른 길로 돌아가 본다", weights: { explore: 3 } },
    { label: "괜찮아, 같이 한 게 재밌었으면", weights: { social: 3 } },
  ] },
  { no: 10, text: "기억에 남는 게임 장면은?", choices: [
    { label: "엔딩에서 울컥한 장면", weights: { story: 3 } },
    { label: "처음 보는 풍경이 펼쳐진 순간", weights: { explore: 3 } },
    { label: "역전승한 한 판", weights: { compete: 3 } },
    { label: "내가 꾸민 공간을 자랑한 순간", weights: { create: 3 } },
  ] },
  { no: 11, text: "캐릭터를 만들 때 나는?", choices: [
    { label: "커스터마이징에 1시간 쓴다", weights: { create: 3 } },
    { label: "기본값으로 바로 시작", weights: { challenge: 1, explore: 2 } },
    { label: "스토리에 맞는 설정을 고민", weights: { story: 3 } },
    { label: "친구와 맞춰서 꾸민다", weights: { social: 2, create: 1 } },
  ] },
  { no: 12, text: "나에게 게임이란?", choices: [
    { label: "새로운 세계로의 여행", weights: { explore: 3 } },
    { label: "나를 시험하는 도전", weights: { challenge: 3 } },
    { label: "이기는 즐거움", weights: { compete: 3 } },
    { label: "사람들과 이어지는 공간", weights: { social: 3 } },
  ] },
];
