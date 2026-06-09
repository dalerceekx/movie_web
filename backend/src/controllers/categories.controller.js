// ─── GET ALL CATEGORIES ──────────────────────────────────────────────────
export async function getCategories(request, reply) {
  const { db } = request.server

  const { rows } = await db.query(`
    SELECT c.id, c.name, c.slug,
           COUNT(mc.movie_id) AS movie_count
    FROM categories c
    LEFT JOIN movie_categories mc ON mc.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name
  `)

  return reply.send(rows)
}

// ─── GET ALL COUNTRIES ───────────────────────────────────────────────────
export async function getCountries(request, reply) {
  const { db } = request.server

  const { rows } = await db.query(`
    SELECT co.id, co.name, co.code,
           COUNT(m.id) AS movie_count
    FROM countries co
    LEFT JOIN movies m ON m.country_id = co.id AND m.is_published = TRUE
    GROUP BY co.id
    ORDER BY co.name
  `)

  return reply.send(rows)
}
