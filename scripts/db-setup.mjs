import { readFileSync } from "node:fs";
import { Pool } from "@neondatabase/serverless";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const schema = readFileSync("db/schema.sql", "utf8");

await pool.query(`DROP TABLE IF EXISTS reviews, restaurants CASCADE;`);
await pool.query(schema);

const restaurant = await pool.query(
  `INSERT INTO restaurants (name, cuisine, area)
   VALUES ('Burrito Patiala', 'Indian', 'Sector 32')
   RETURNING id`
);
const id = restaurant.rows[0].id;

await pool.query(
  `INSERT INTO reviews (restaurant_id, rating, comment, created_at) VALUES
   ($1, 5, 'Paneer burrito is unreal',   NOW() - INTERVAL '8 days'),
   ($1, 4, 'Good, but slow service',     NOW() - INTERVAL '6 days'),
   ($1, 4, 'Solid. Would repeat.',       NOW() - INTERVAL '2 days')`,
  [id]
);

const rows = await pool.query(
  `SELECT r.id, r.name, r.cuisine, r.area,
          v.id AS review_id, v.rating, v.comment, v.created_at
   FROM restaurants r
   LEFT JOIN reviews v ON v.restaurant_id = r.id
   ORDER BY v.created_at DESC`
);

console.log("Rows now in the database:\n");
console.table(rows.rows);
await pool.end();
