// ─── ADMIN: STATS ──────────────────────────────────────────────────────────
export async function getStats(request, reply) {
  const { db } = request.server

  const [users, premium, movies, topMovies] = await Promise.all([
    db.query(`
      SELECT 
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '1 day')  AS today,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') AS this_month
      FROM users
    `),
    db.query(`SELECT COUNT(*) AS premium FROM users WHERE premium_until > NOW()`),
    db.query(`SELECT COUNT(*) AS total FROM movies WHERE is_published=TRUE`),
    db.query(`
      SELECT id, title, poster, views FROM movies
      WHERE is_published=TRUE ORDER BY views DESC LIMIT 5
    `)
  ])

  return reply.send({
    users:      users.rows[0],
    premium:    premium.rows[0].premium,
    movies:     movies.rows[0].total,
    top_movies: topMovies.rows
  })
}

// ─── ADMIN: LIST USERS ────────────────────────────────────────────────────
export async function getUsers(request, reply) {
  const { db } = request.server
  const { page = 1, limit = 50, q } = request.query
  const offset = (page - 1) * limit

  const params = []
  let where = 'WHERE 1=1'
  if (q) { where += ` AND (email ILIKE $1 OR username ILIKE $1)`; params.push(`%${q}%`) }

  const { rows } = await db.query(`
    SELECT id, fullname, username, email, role, is_banned, premium_until, created_at
    FROM users ${where}
    ORDER BY created_at DESC LIMIT $${params.length+1} OFFSET $${params.length+2}
  `, [...params, limit, offset])

  return reply.send(rows)
}

// ─── ADMIN: BAN/UNBAN USER ────────────────────────────────────────────────
export async function banUser(request, reply) {
  const { db } = request.server
  const { id } = request.params
  const { banned } = request.body

  const { rowCount } = await db.query('UPDATE users SET is_banned=$1 WHERE id=$2', [banned, id])
  if (rowCount === 0) {
    return reply.code(404).send({ error: 'Foydalanuvchi topilmadi' })
  }
  return reply.send({ ok: true })
}

// ─── ADMIN: SET PREMIUM ──────────────────────────────────────────────────
export async function setPremium(request, reply) {
  const { db } = request.server
  const { id } = request.params
  const { days = 30 } = request.body

  const { rowCount } = await db.query(
    `UPDATE users SET premium_until = NOW() + ($1 || ' days')::INTERVAL WHERE id=$2`,
    [days, id]
  )
  if (rowCount === 0) {
    return reply.code(404).send({ error: 'Foydalanuvchi topilmadi' })
  }
  return reply.send({ ok: true })
}

// ─── ADMIN: CHANGE USER ROLE ─────────────────────────────────────────────
export async function changeUserRole(request, reply) {
  const { db } = request.server
  const { id } = request.params
  const { role } = request.body

  if (!['user', 'admin'].includes(role)) {
    return reply.code(400).send({ error: 'Role faqat "user" yoki "admin" bo\'lishi mumkin' })
  }

  const { rowCount } = await db.query('UPDATE users SET role=$1 WHERE id=$2', [role, id])
  if (rowCount === 0) {
    return reply.code(404).send({ error: 'Foydalanuvchi topilmadi' })
  }
  return reply.send({ ok: true })
}

// ─── ADMIN: CREATE MOVIE ─────────────────────────────────────────────────
export async function createMovie(request, reply) {
  const { db } = request.server
  const {
    title, description, poster, trailer, release_year,
    duration, type = 'movie', country_id, imdb_rating,
    is_premium = false, categories = []
  } = request.body

  const { rows } = await db.query(`
    INSERT INTO movies
      (title, description, poster, trailer, release_year, duration,
       type, country_id, imdb_rating, is_premium, is_published)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,TRUE)
    RETURNING *
  `, [title, description, poster, trailer, release_year, duration,
      type, country_id, imdb_rating, is_premium])

  const movie = rows[0]

  if (categories.length) {
    const catValues = categories.map((cid, i) => `($1, $${i+2})`).join(',')
    await db.query(
      `INSERT INTO movie_categories (movie_id, category_id) VALUES ${catValues}`,
      [movie.id, ...categories]
    )
  }

  return reply.code(201).send(movie)
}

// ─── ADMIN: UPDATE MOVIE ─────────────────────────────────────────────────
export async function updateMovie(request, reply) {
  const { db } = request.server
  const { id } = request.params
  const fields = request.body
  const allowed = ['title','description','poster','trailer','release_year',
                   'duration','is_premium','is_published','imdb_rating']

  const updates = []
  const params = []
  let i = 1

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = $${i++}`)
      params.push(fields[key])
    }
  }

  if (!updates.length) return reply.code(400).send({ error: 'O\'zgarish yo\'q' })

  updates.push(`updated_at = NOW()`)
  params.push(id)

  const { rows } = await db.query(
    `UPDATE movies SET ${updates.join(', ')} WHERE id=$${i} RETURNING *`,
    params
  )

  if (rows.length === 0) {
    return reply.code(404).send({ error: 'Film topilmadi' })
  }

  return reply.send(rows[0])
}

// ─── ADMIN: DELETE MOVIE ─────────────────────────────────────────────────
export async function deleteMovie(request, reply) {
  const { db } = request.server
  const { rowCount } = await db.query('DELETE FROM movies WHERE id=$1', [request.params.id])
  if (rowCount === 0) {
    return reply.code(404).send({ error: 'Film topilmadi' })
  }
  return reply.send({ ok: true })
}

// ─── ADMIN: ADD VIDEO SOURCE ─────────────────────────────────────────────
export async function addMovieSource(request, reply) {
  const { db } = request.server
  const { quality, url, hls_url } = request.body

  const { rows } = await db.query(`
    INSERT INTO video_sources (movie_id, quality, url, hls_url)
    VALUES ($1,$2,$3,$4) RETURNING *
  `, [request.params.id, quality, url, hls_url])

  return reply.code(201).send(rows[0])
}

// ─── ADMIN: ADD SEASON ───────────────────────────────────────────────────
export async function addSeason(request, reply) {
  const { db } = request.server
  const { number, title } = request.body

  const { rows } = await db.query(
    'INSERT INTO seasons (movie_id, number, title) VALUES ($1,$2,$3) RETURNING *',
    [request.params.id, number, title]
  )
  return reply.code(201).send(rows[0])
}

// ─── ADMIN: ADD EPISODE ──────────────────────────────────────────────────
export async function addEpisode(request, reply) {
  const { db } = request.server
  const { number, title, description, duration } = request.body

  const { rows } = await db.query(`
    INSERT INTO episodes (season_id, number, title, description, duration)
    VALUES ($1,$2,$3,$4,$5) RETURNING *
  `, [request.params.season_id, number, title, description, duration])

  return reply.code(201).send(rows[0])
}

// ─── ADMIN: ADD EPISODE SOURCE ───────────────────────────────────────────
export async function addEpisodeSource(request, reply) {
  const { db } = request.server
  const { quality, url, hls_url } = request.body

  const { rows } = await db.query(`
    INSERT INTO episode_sources (episode_id, quality, url, hls_url)
    VALUES ($1,$2,$3,$4) RETURNING *
  `, [request.params.episode_id, quality, url, hls_url])

  return reply.code(201).send(rows[0])
}

// ─── ADMIN: MANAGE CATEGORIES ────────────────────────────────────────────
export async function createCategory(request, reply) {
  const { db } = request.server
  const { name, slug } = request.body

  const { rows } = await db.query(
    'INSERT INTO categories (name, slug) VALUES ($1,$2) RETURNING *',
    [name, slug]
  )
  return reply.code(201).send(rows[0])
}

export async function updateCategory(request, reply) {
  const { db } = request.server
  const { id } = request.params
  const { name, slug } = request.body

  const { rows } = await db.query(
    `UPDATE categories SET name=COALESCE($1,name), slug=COALESCE($2,slug) WHERE id=$3 RETURNING *`,
    [name, slug, id]
  )
  if (rows.length === 0) {
    return reply.code(404).send({ error: 'Kategoriya topilmadi' })
  }
  return reply.send(rows[0])
}

export async function deleteCategory(request, reply) {
  const { db } = request.server
  const { rowCount } = await db.query('DELETE FROM categories WHERE id=$1', [request.params.id])
  if (rowCount === 0) {
    return reply.code(404).send({ error: 'Kategoriya topilmadi' })
  }
  return reply.send({ ok: true })
}

// ─── ADMIN: MANAGE COUNTRIES ─────────────────────────────────────────────
export async function createCountry(request, reply) {
  const { db } = request.server
  const { name, code } = request.body

  const { rows } = await db.query(
    'INSERT INTO countries (name, code) VALUES ($1,$2) RETURNING *',
    [name, code]
  )
  return reply.code(201).send(rows[0])
}

export async function deleteCountry(request, reply) {
  const { db } = request.server
  const { rowCount } = await db.query('DELETE FROM countries WHERE id=$1', [request.params.id])
  if (rowCount === 0) {
    return reply.code(404).send({ error: 'Davlat topilmadi' })
  }
  return reply.send({ ok: true })
}
