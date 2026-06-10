// ─── GET ALL MOVIES ────────────────────────────────────────────────────────
export async function getMovies(request, reply) {
  const { db } = request.server
  const {
    type, category, country, year,
    sort = 'created_at', order = 'desc',
    page = 1, limit = 20, q
  } = request.query

  const offset = (page - 1) * limit
  const conditions = ['m.is_published = TRUE']
  const params = []
  let i = 1

  if (type)     { conditions.push(`m.type = $${i++}`);         params.push(type) }
  if (country)  { conditions.push(`m.country_id = $${i++}`);   params.push(country) }
  if (year)     { conditions.push(`m.release_year = $${i++}`); params.push(year) }
  if (q) {
    conditions.push(`m.title ILIKE $${i++}`)
    params.push(`%${q}%`)
  }

  let categoryJoin = ''
  if (category) {
    categoryJoin = `JOIN movie_categories mc ON mc.movie_id = m.id
                    JOIN categories c ON c.id = mc.category_id AND c.slug = $${i++}`
    params.push(category)
  }

  const where = conditions.join(' AND ')
  const allowedSorts = { 'created_at': 'm.created_at', 'views': 'm.views', 'year': 'm.release_year', 'rating': 'm.imdb_rating' }
  const sortCol = allowedSorts[sort] || 'm.created_at'
  const sortDir = order === 'asc' ? 'ASC' : 'DESC'

  const sql = `
    SELECT m.id, m.title, m.poster, m.type, m.release_year,
           m.duration, m.views, m.imdb_rating, m.is_premium,
           co.name AS country,
           COALESCE(
             json_agg(DISTINCT jsonb_build_object('id', cat.id, 'name', cat.name, 'slug', cat.slug))
             FILTER (WHERE cat.id IS NOT NULL), '[]'
           ) AS categories
    FROM movies m
    LEFT JOIN countries co ON co.id = m.country_id
    LEFT JOIN movie_categories mcat ON mcat.movie_id = m.id
    LEFT JOIN categories cat ON cat.id = mcat.category_id
    ${categoryJoin}
    WHERE ${where}
    GROUP BY m.id, co.name
    ORDER BY ${sortCol} ${sortDir}
    LIMIT $${i} OFFSET $${i + 1}
  `
  params.push(limit, offset)
  i += 2

  const countSql = `
    SELECT COUNT(DISTINCT m.id) 
    FROM movies m ${categoryJoin}
    WHERE ${where}
  `

  const [{ rows }, { rows: countRows }] = await Promise.all([
    db.query(sql, params),
    db.query(countSql, params.slice(0, -2))
  ])

  return reply.send({
    data:  rows,
    total: parseInt(countRows[0].count),
    page:  parseInt(page),
    limit: parseInt(limit)
  })
}

// ─── GET SINGLE MOVIE ──────────────────────────────────────────────────────
export async function getMovie(request, reply) {
  const { db } = request.server
  const { id } = request.params

  const { rows } = await db.query(`
    SELECT m.*,
           co.name AS country_name,
           COALESCE(
             json_agg(DISTINCT jsonb_build_object('id', cat.id, 'name', cat.name))
             FILTER (WHERE cat.id IS NOT NULL), '[]'
           ) AS categories,
           COALESCE(
             json_agg(DISTINCT jsonb_build_object(
               'quality', vs.quality, 'hls_url', vs.hls_url
             )) FILTER (WHERE vs.id IS NOT NULL), '[]'
           ) AS sources
    FROM movies m
    LEFT JOIN countries co ON co.id = m.country_id
    LEFT JOIN movie_categories mc ON mc.movie_id = m.id
    LEFT JOIN categories cat ON cat.id = mc.category_id
    LEFT JOIN video_sources vs ON vs.movie_id = m.id
    WHERE m.id = $1 AND m.is_published = TRUE
    GROUP BY m.id, co.name
  `, [id])

  if (rows.length === 0) {
    return reply.code(404).send({ error: 'Film topilmadi' })
  }

  // Premium film uchun: faqat premium user source ko'ra oladi
  const movie = rows[0]
  if (movie.is_premium) {
    const user = request.user
    const hasPremium = user?.premium_until && new Date(user.premium_until) > new Date()
    if (!hasPremium && user?.role !== 'admin') {
      movie.sources = []
    }
  }

  // View count +1
  await db.query('UPDATE movies SET views = views + 1 WHERE id = $1', [id])

  return reply.send(movie)
}

// ─── SEARCH ────────────────────────────────────────────────────────────────
export async function searchMovies(request, reply) {
  const { db } = request.server
  const { q, limit = 10 } = request.query

  if (!q || q.length < 2) {
    return reply.send([])
  }

  const { rows } = await db.query(`
    SELECT id, title, poster, type, release_year, imdb_rating
    FROM movies
    WHERE is_published = TRUE 
      AND (title ILIKE $1 OR title % $2)
    ORDER BY similarity(title, $2) DESC, views DESC
    LIMIT $3
  `, [`%${q}%`, q, limit])

  return reply.send(rows)
}

// ─── TOP 10 ────────────────────────────────────────────────────────────────
export async function getTop10(request, reply) {
  const { db } = request.server

  const { rows } = await db.query(`
    SELECT id, title, poster, type, release_year, views, imdb_rating
    FROM movies
    WHERE is_published = TRUE
    ORDER BY views DESC
    LIMIT 10
  `)

  return reply.send(rows)
}

// ─── GET SINGLE MOVIE BY SLUG ──────────────────────────────────────────────
export async function getMovieBySlug(request, reply) {
  const { db } = request.server
  const { slug } = request.params

  const { rows } = await db.query(`
    SELECT m.*,
           co.name AS country_name,
           COALESCE(
             json_agg(DISTINCT jsonb_build_object('id', cat.id, 'name', cat.name))
             FILTER (WHERE cat.id IS NOT NULL), '[]'
           ) AS categories,
           COALESCE(
             json_agg(DISTINCT jsonb_build_object(
               'quality', vs.quality, 'hls_url', vs.hls_url
             )) FILTER (WHERE vs.id IS NOT NULL), '[]'
           ) AS sources
    FROM movies m
    LEFT JOIN countries co ON co.id = m.country_id
    LEFT JOIN movie_categories mc ON mc.movie_id = m.id
    LEFT JOIN categories cat ON cat.id = mc.category_id
    LEFT JOIN video_sources vs ON vs.movie_id = m.id
    WHERE m.slug = $1 AND m.is_published = TRUE
    GROUP BY m.id, co.name
  `, [slug])

  if (rows.length === 0) {
    return reply.code(404).send({ error: 'Film topilmadi' })
  }

  const movie = rows[0]
  if (movie.is_premium) {
    const user = request.user
    const hasPremium = user?.premium_until && new Date(user.premium_until) > new Date()
    if (!hasPremium && user?.role !== 'admin') {
      movie.sources = []
    }
  }

  await db.query('UPDATE movies SET views = views + 1 WHERE id = $1', [movie.id])

  return reply.send(movie)
}

// ─── GET SEASONS (series) ──────────────────────────────────────────────────
export async function getSeasons(request, reply) {
  const { db } = request.server
  const { id } = request.params

  const { rows: seasons } = await db.query(`
    SELECT s.id, s.number, s.title,
           json_agg(
             jsonb_build_object(
               'id', e.id, 'number', e.number,
               'title', e.title, 'duration', e.duration
             ) ORDER BY e.number
           ) AS episodes
    FROM seasons s
    LEFT JOIN episodes e ON e.season_id = s.id
    WHERE s.movie_id = $1
    GROUP BY s.id
    ORDER BY s.number
  `, [id])

  return reply.send(seasons)
}

// ─── RECOMMENDATIONS ───────────────────────────────────────────────────────
export async function getRecommendations(request, reply) {
  const { db } = request.server
  const userId = request.user.id
  const limit = parseInt(request.query.limit) || 10

  // 1. Userning ko'rgan filmlari asosida eng ko'p qaysi janrlarni ko'rganini topish
  const { rows: historyCats } = await db.query(`
    SELECT mc.category_id, COUNT(mc.movie_id) as count
    FROM watch_history wh
    JOIN movie_categories mc ON mc.movie_id = wh.movie_id
    WHERE wh.user_id = $1
    GROUP BY mc.category_id
    ORDER BY count DESC
    LIMIT 3
  `, [userId])

  if (historyCats.length === 0) {
    // Agar umuman tarix bo'lmasa, Top 10 filmlarni qaytaramiz (Fallback)
    const { rows } = await db.query(`
      SELECT id, title, poster, type, release_year, views, imdb_rating
      FROM movies
      WHERE is_published = TRUE
      ORDER BY views DESC
      LIMIT $1
    `, [limit])
    return reply.send(rows)
  }

  const categoryIds = historyCats.map(c => c.category_id)

  // 2. Shu janrlardagi foydalanuvchi hali ko'rmagan, ko'p ko'rilgan filmlarni topish
  const { rows } = await db.query(`
    SELECT DISTINCT m.id, m.title, m.poster, m.type, m.release_year, m.views, m.imdb_rating
    FROM movies m
    JOIN movie_categories mc ON mc.movie_id = m.id
    WHERE mc.category_id = ANY($1)
      AND m.is_published = TRUE
      AND m.id NOT IN (
        SELECT movie_id FROM watch_history WHERE user_id = $2 AND movie_id IS NOT NULL
      )
    ORDER BY m.views DESC
    LIMIT $3
  `, [categoryIds, userId, limit])

  // Agar natija yetarli bo'lmasa, yetishmayotgan qismini shunchaki top filmlardan to'ldirish mumkin
  if (rows.length < limit) {
    const needed = limit - rows.length
    const existingIds = rows.map(r => r.id)

    let moreRowsQuery
    let moreRowsParams

    if (existingIds.length > 0) {
      moreRowsQuery = `
        SELECT id, title, poster, type, release_year, views, imdb_rating
        FROM movies
        WHERE is_published = TRUE AND id != ALL($1)
        ORDER BY views DESC
        LIMIT $2
      `
      moreRowsParams = [existingIds, needed]
    } else {
      moreRowsQuery = `
        SELECT id, title, poster, type, release_year, views, imdb_rating
        FROM movies
        WHERE is_published = TRUE
        ORDER BY views DESC
        LIMIT $1
      `
      moreRowsParams = [needed]
    }

    const { rows: moreRows } = await db.query(moreRowsQuery, moreRowsParams)
    
    return reply.send([...rows, ...moreRows])
  }

  return reply.send(rows)
}
