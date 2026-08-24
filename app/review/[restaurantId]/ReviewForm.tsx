"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReviewForm({
  restaurantId,
  restaurantName,
}: {
  restaurantId: number;
  restaurantName: string;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = rating >= 1 && comment.trim() !== "" && !submitting;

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
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      <div>
        <label className="block text-sm text-[#6B6862] mb-3">
          Your rating for {restaurantName}
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              className={`text-3xl leading-none transition-colors ${
                star <= rating ? "text-[#B45309]" : "text-[#DDD9D0] hover:text-[#B8B2A5]"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="comment" className="block text-sm text-[#6B6862] mb-3">
          Your review
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          placeholder="A few honest words…"
          className="w-full rounded-lg border border-[#E4E0D7] bg-white px-4 py-3 text-[#1C1B18] placeholder:text-[#B8B2A5] focus:outline-none focus:border-[#B45309]"
        />
      </div>

      {error && (
        <p className="text-sm text-[#B3402E]" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="rounded-lg bg-[#B45309] px-5 py-3 text-sm font-medium text-white disabled:bg-[#DDD9D0] disabled:text-[#8A867C]"
      >
        {submitting ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}
