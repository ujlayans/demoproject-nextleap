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

function Stars({ n }: { n: number }) {
  return <span className="text-[#B45309]">{"★".repeat(n)}</span>;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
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
      <main className="max-w-[560px] mx-auto px-6 py-24 text-center">
        <p className="text-[#6B6862]">This restaurant does not exist.</p>
      </main>
    );

  if (!data)
    return (
      <main className="max-w-[560px] mx-auto px-6 py-24 text-center">
        <p className="text-[#6B6862]">Loading…</p>
      </main>
    );

  return (
    <main className="max-w-[560px] mx-auto px-6 py-16">
      {/* Header */}
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{data.name}</h1>
        <p className="mt-2 text-sm text-[#6B6862]">
          {data.cuisine} · {data.area}
        </p>
      </header>

      {/* The big number — the backend computed it, this page only prints it. */}
      {data.totalReviews > 0 && (
        <section className="mt-12 flex items-baseline gap-3">
          <span className="text-6xl font-semibold tracking-tight">
            {data.averageRating}
          </span>
          <span className="text-sm text-[#6B6862]">
            {data.totalReviews} review{data.totalReviews === 1 ? "" : "s"}
          </span>
        </section>
      )}

      {/* Latest review, set apart */}
      {data.latestReview && (
        <section className="mt-10 rounded-lg border border-[#E9E2D4] bg-[#F6F0E4] p-5">
          <p className="text-xs uppercase tracking-wide text-[#B45309]">
            Latest
          </p>
          <div className="mt-2">
            <Stars n={data.latestReview.rating} />
          </div>
          <p className="mt-2">{data.latestReview.comment}</p>
          <p className="mt-3 text-xs text-[#8A867C]">
            {formatDate(data.latestReview.createdAt)}
          </p>
        </section>
      )}

      {/* Empty state */}
      {data.totalReviews === 0 && (
        <section className="mt-12 rounded-lg border border-dashed border-[#DDD9D0] p-8 text-center">
          <p className="text-[#6B6862]">
            No reviews yet. Be the first to review {data.name}.
          </p>
        </section>
      )}

      {/* Older reviews */}
      {data.reviews.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm uppercase tracking-wide text-[#8A867C]">
            Earlier reviews
          </h2>
          <ul className="mt-4 divide-y divide-[#EDEAE2]">
            {data.reviews.map((review) => (
              <li key={review.id} className="py-4">
                <Stars n={review.rating} />
                <p className="mt-1.5">{review.comment}</p>
                <p className="mt-1.5 text-xs text-[#8A867C]">
                  {formatDate(review.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Call to action */}
      <footer className="mt-14 border-t border-[#EDEAE2] pt-8">
        <Link
          href={`/review/${params.id}`}
          className="inline-block rounded-lg bg-[#B45309] px-5 py-3 text-sm font-medium text-white"
        >
          Write a review
        </Link>
      </footer>
    </main>
  );
}
