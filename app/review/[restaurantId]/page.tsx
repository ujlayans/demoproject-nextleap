import { neon } from "@neondatabase/serverless";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReviewForm from "./ReviewForm";

const sql = neon(process.env.DATABASE_URL!);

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
    <main className="max-w-[560px] mx-auto px-6 py-16">
      <Link href={`/restaurant/${restaurant.id}`} className="text-sm text-[#6B6862] hover:text-[#1C1B18]">
        ← Back
      </Link>
      <h1 className="mt-6 text-2xl font-semibold">Review {restaurant.name}</h1>
      <p className="mt-1 text-sm text-[#6B6862]">How was it? Be honest.</p>
      <div className="mt-10">
        <ReviewForm restaurantId={restaurant.id} restaurantName={restaurant.name} />
      </div>
    </main>
  );
}
