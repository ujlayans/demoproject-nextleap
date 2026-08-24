import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const restaurantId = Number(id);

  const restaurants = await sql`
    SELECT name, cuisine, area FROM restaurants WHERE id = ${restaurantId}
  `;
  if (restaurants.length === 0) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }
  const { name, cuisine, area } = restaurants[0];

  // Store facts, compute answers: AVG and COUNT run here, fresh, on every load.
  const stats = await sql`
    SELECT
      ROUND(AVG(rating)::numeric, 1) AS average_rating,
      COUNT(*)::int                  AS total_reviews
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `;
  const averageRating =
    stats[0].total_reviews === 0 ? null : Number(stats[0].average_rating);
  const totalReviews = stats[0].total_reviews;

  const allReviews = await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC
  `;

  const shaped = allReviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.created_at,
  }));

  const [latestReview, ...olderReviews] = shaped;

  return NextResponse.json({
    name,
    cuisine,
    area,
    averageRating,
    totalReviews,
    latestReview: latestReview ?? null,
    reviews: olderReviews,
  });
}
