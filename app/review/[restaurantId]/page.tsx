import { neon } from "@neondatabase/serverless";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReviewForm from "./ReviewForm";

const sql = neon(process.env.DATABASE_URL!);

const RED = "#E23744";

function initials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ restaurantId: string }>;
}) {
  const { restaurantId } = await params;
  const rows = await sql`
    SELECT id, name FROM restaurants WHERE id = ${Number(restaurantId)}
  `;
  if (rows.length === 0) notFound();

  const restaurant = rows[0];

  return (
    <main className="min-h-screen bg-[#F5F5F3] pb-16">
      <div className="max-w-[560px] mx-auto px-4 pt-5">
        <Link
          href={`/restaurant/${restaurant.id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-900"
        >
          ← Back to restaurant
        </Link>

        {/* ── Header card ─────────────────────────────────────────── */}
        <section className="mt-3 overflow-hidden rounded-3xl bg-white shadow-sm">
          <div
            className="flex h-24 items-center justify-center"
            style={{ backgroundColor: RED }}
          >
            <span className="text-4xl font-extrabold tracking-widest text-white">
              {initials(restaurant.name)}
            </span>
          </div>
          <div className="p-5">
            <h1 className="text-xl font-bold text-gray-900">
              Review {restaurant.name}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              How was it? Be honest.
            </p>
          </div>
        </section>

        {/* ── Form card ───────────────────────────────────────────── */}
        <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
          <ReviewForm
            restaurantId={restaurant.id}
            restaurantName={restaurant.name}
          />
        </section>
      </div>
    </main>
  );
}
