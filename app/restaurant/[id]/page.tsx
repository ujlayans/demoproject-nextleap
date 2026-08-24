"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type RestaurantData = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

const RED = "#E23744";
const GREEN = "#16A34A";
const ORANGE = "#F59E0B";

function Stars({ n }: { n: number }) {
  return <span className="text-[#F59E0B]">{"★".repeat(n)}</span>;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function timeAgo(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function ratingColor(rating: number) {
  if (rating <= 1) return RED;
  if (rating <= 3) return ORANGE;
  return GREEN;
}

function RatingBadge({ value }: { value: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-sm font-bold text-white shrink-0"
      style={{ backgroundColor: ratingColor(value) }}
    >
      {value}
    </span>
  );
}

export default function RestaurantPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<RestaurantData | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/restaurants/${params.id}`)
      .then((res) => {
        if (res.status === 404) throw new Error("not-found");
        return res.json();
      })
      .then(setData)
      .catch(() => setNotFound(true));
  }, [params.id]);

  if (notFound)
    return (
      <main className="min-h-screen bg-[#F5F5F3] flex items-center justify-center px-6">
        <p className="rounded-2xl bg-white px-6 py-5 text-sm text-gray-500 shadow-sm">
          This restaurant does not exist.
        </p>
      </main>
    );

  if (!data)
    return (
      <main className="min-h-screen bg-[#F5F5F3] flex items-center justify-center px-6">
        <p className="text-sm text-gray-400">Loading…</p>
      </main>
    );

  return (
    <main className="min-h-screen bg-[#F5F5F3] pb-32">
      {/* ── Top header ────────────────────────────────────────────── */}
      <header className="bg-white">
        <div className="max-w-[560px] mx-auto px-4 py-3.5 flex items-center justify-between">
          <span className="text-xl font-extrabold tracking-tight">
            <span style={{ color: RED }}>zomato</span>
            <span className="text-gray-300">-live</span>
          </span>
          <span
            className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest"
            style={{ color: RED }}
          >
            Beta
          </span>
        </div>
      </header>

      <div className="max-w-[560px] mx-auto px-4 pt-5">

        {/* ── Header card ─────────────────────────────────────────── */}
        <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
          <div
            className="flex h-36 items-center justify-center"
            style={{ backgroundColor: RED }}
          >
            <span className="text-6xl font-extrabold tracking-widest text-white">
              {initials(data.name)}
            </span>
          </div>

          <div className="flex items-start justify-between gap-4 p-5">
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold text-gray-900">
                {data.name}
              </h1>
              <p className="mt-1 text-sm text-gray-500">{data.area}, Noida</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-[#C2410C]">
                  {data.cuisine}
                </span>
              </div>

              <p className="mt-3 text-xs font-medium text-gray-400">
                {data.totalReviews} review{data.totalReviews === 1 ? "" : "s"}
              </p>
            </div>

            {/* Overall rating — computed by the backend, printed here */}
            {data.averageRating !== null && (
              <div
                className="flex shrink-0 flex-col items-center justify-center rounded-2xl px-4 py-3 text-white shadow-sm"
                style={{ backgroundColor: GREEN }}
              >
                <span className="text-3xl font-extrabold leading-none">
                  {data.averageRating}
                </span>
                <span className="mt-1 text-[10px] font-medium opacity-90">
                  ★ out of 5
                </span>
              </div>
            )}
          </div>
        </section>

        {/* ── Empty state ─────────────────────────────────────────── */}
        {data.totalReviews === 0 && (
          <section className="mt-6 rounded-3xl border border-dashed border-gray-300 bg-white p-10 text-center shadow-sm">
            <p className="text-sm text-gray-500">
              No reviews yet. Be the first to review{" "}
              <span className="font-semibold text-gray-700">{data.name}</span>.
            </p>
          </section>
        )}

        {/* ── Latest review ───────────────────────────────────────── */}
        {data.latestReview && (
          <>
            <h2 className="mt-8 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Latest Review
            </h2>
            <article
              className="mt-3 rounded-3xl border-l-[6px] bg-white p-5 shadow-sm"
              style={{ borderColor: GREEN }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: "#DCFCE7", color: GREEN }}
                >
                  Latest
                </span>
                <RatingBadge value={data.latestReview.rating} />
              </div>

              <div className="mt-4">
                <Stars n={data.latestReview.rating} />
              </div>
              <p className="mt-2.5 text-[15px] leading-relaxed text-gray-800">
                {data.latestReview.comment}
              </p>
              <p className="mt-4 text-xs font-medium text-gray-400">
                {timeAgo(data.latestReview.createdAt)}
              </p>
            </article>
          </>
        )}

        {/* ── Earlier reviews ─────────────────────────────────────── */}
        {data.reviews.length > 0 && (
          <>
            <h2 className="mt-8 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Earlier Reviews
            </h2>
            <ul className="mt-3 space-y-3">
              {data.reviews.map((review) => (
                <li
                  key={review.id}
                  className="rounded-2xl bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <RatingBadge value={review.rating} />
                    <span className="text-xs font-medium text-gray-400">
                      {timeAgo(review.createdAt)}
                    </span>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-gray-800">
                    {review.comment}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* ── Fixed bottom CTA ──────────────────────────────────────── */}
      <div className="fixed inset-x-0 bottom-0 border-t border-gray-100 bg-white/95 backdrop-blur">
        <div className="max-w-[560px] mx-auto px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <Link
            href={`/review/${params.id}`}
            className="block w-full rounded-2xl py-3.5 text-center text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-95 active:opacity-90"
            style={{ backgroundColor: RED }}
          >
            Write a Review
          </Link>
        </div>
      </div>
    </main>
  );
}
