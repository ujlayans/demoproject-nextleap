import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

// The backend never trusts the frontend. Validation order matters:
// cheapest checks first, database lookup last.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const { restaurantId, rating, comment } = body as {
    restaurantId?: number;
    rating?: number;
    comment?: string;
  };

  // Check 1: rating is a whole number between 1 and 5
  if (
    !Number.isInteger(rating) ||
    (rating as number) < 1 ||
    (rating as number) > 5
  ) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 }
    );
  }

  // Check 2: comment is non-empty after trimming whitespace
  if (typeof comment !== "string" || comment.trim() === "") {
    return NextResponse.json(
      { error: "Comment cannot be empty." },
      { status: 400 }
    );
  }

  // Check 3: the restaurant actually exists (database lookup)
  const restaurants = await sql`
    SELECT id FROM restaurants WHERE id = ${restaurantId}
  `;
  if (restaurants.length === 0) {
    return NextResponse.json(
      { error: `Restaurant ${restaurantId} does not exist.` },
      { status: 400 }
    );
  }

  // All checks passed. Write exactly one fact. Nothing else changes.
  const inserted = await sql`
    INSERT INTO reviews (restaurant_id, rating, comment)
    VALUES (${restaurantId}, ${rating}, ${comment})
    RETURNING id
  `;

  return NextResponse.json(
    { success: true, reviewId: inserted[0].id },
    { status: 201 }
  );
}
