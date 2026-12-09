"use client";
import { useCallback, useEffect, useState } from "react";
import { api, ReviewCard, useMe, type Review } from "../components/ui";

export default function Feed() {
  const me = useMe();
  const [tab, setTab] = useState<"latest" | "popular" | "mine">("latest");
  const [items, setItems] = useState<Review[]>([]);
  const [more, setMore] = useState(true);
  const url = (offset: number) => `/api/reviews?${tab === "mine" ? "mine=1" : "tab=" + tab}&offset=${offset}`;
  const load = useCallback(async () => {
    const d = await api<{ reviews: Review[] }>(url(0));
    setItems(d.reviews);
    setMore(d.reviews.length === 20);
  }, [tab]); // eslint-disable-line
  useEffect(() => { load(); }, [load]);
  const loadMore = async () => {
    const d = await api<{ reviews: Review[] }>(url(items.length));
    setItems([...items, ...d.reviews]);
    setMore(d.reviews.length === 20);
  };
  return (
    <div>
      <h1>리뷰 피드</h1>
      <div className="row" style={{ marginBottom: 10 }}>
        <span className={`chip ${tab === "latest" ? "on" : ""}`} onClick={() => setTab("latest")}>최신</span>
        <span className={`chip ${tab === "popular" ? "on" : ""}`} onClick={() => setTab("popular")}>인기</span>
        {me && <span className={`chip ${tab === "mine" ? "on" : ""}`} onClick={() => setTab("mine")}>내 리뷰</span>}
      </div>
      {items.length === 0 && <p className="sub">아직 리뷰가 없어요. 게임 상세 화면에서 리뷰를 남겨 보세요.</p>}
      {items.map((r) => <ReviewCard key={r.id} review={r} meId={me?.id ?? undefined} onChange={load} />)}
      {more && items.length > 0 && <button className="btn" style={{ width: "100%", marginTop: 10 }} onClick={loadMore}>더 보기</button>}
    </div>
  );
}
