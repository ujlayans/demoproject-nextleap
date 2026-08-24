"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const RED = "#E23744";
const ORANGE = "#F59E0B";

export default function ReviewForm({
  restaurantId,
  restaurantName,
}: {
  restaurantId: number;
  restaurantName: string;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = rating >= 1 && comment.trim() !== "" && !submitting;
  const visibleStars = hovered || rating;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restaurantId, rating, comment }),
    });
    const data = await res.json();

    if (!res.ok) {
      // Show exactly what the backend said. Never invent our own message.
      setError(data.error);
      setSubmitting(false);
      return;
    }
    router.push(`/restaurant/${restaurantId}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-7">
      {/* ── Rating ─────────────────────────────────────────────────── */}
      <div>
        <label className="mb-3 block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">
          Your Rating
        </label>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              className={`rounded-xl p-1.5 text-4xl leading-none transition-all duration-150 ${
                star <= visibleStars
                  ? "scale-105"
                  : "text-gray-200 hover:text-gray-300"
              }`}
              style={star <= visibleStars ? { color: ORANGE } : undefined}
            >
              ★
            </button>
          ))}
        </div>
        <p className="mt-2.5 h-4 text-xs font-medium text-gray-400">
          {rating >= 1
            ? `${rating} out of 5 for ${restaurantName}`
            : "Tap to rate"}
        </p>
      </div>

      {/* ── Review text ────────────────────────────────────────────── */}
      <div>
        <label
          htmlFor="comment"
          className="mb-3 block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400"
        >
          Your Review
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={5}
          placeholder="A few honest words…"
          className="w-full resize-none rounded-2xl border border-gray-200 bg-[#FAFAF9] px-4 py-3.5 text-[15px] leading-relaxed text-gray-900 placeholder:text-gray-300 focus:border-[#E23744] focus:outline-none focus:ring-2 focus:ring-[#E23744]/10"
        />
      </div>

      {/* ── Backend error, verbatim ────────────────────────────────── */}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-[#B3402E]"
        >
          {error}
        </p>
      )}

      {/* ── Submit — matches the red CTA on the restaurant page ────── */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full rounded-2xl py-3.5 text-center text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-95 active:opacity-90 disabled:bg-gray-100 disabled:text-gray-400 disabled:shadow-none"
        style={canSubmit ? { backgroundColor: RED } : undefined}
      >
        {submitting ? "Submitting…" : "Submit Review"}
      </button>
    </form>
  );
}
