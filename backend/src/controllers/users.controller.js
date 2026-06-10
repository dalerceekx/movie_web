import bcryptjs from 'bcryptjs'

// ─── GET PROFILE ───────────────────────────────────────────────────────────
export async function getProfile(request, reply) {
  const { db } = request.server
  const { rows } = await db.query(
    `SELECT id, fullname, username, email, avatar, role, premium_until, created_at
     FROM users WHERE id=$1`,
    [request.user.id]
  )
  return reply.send(rows[0])
}

// ─── UPDATE PROFILE ────────────────────────────────────────────────────────
export async function updateProfile(request, reply) {
  const { db } = request.server
  const { fullname, username } = request.body
  const { id } = request.user

  if (username) {
    const { rows: existing } = await db.query(
      'SELECT id FROM users WHERE username=$1 AND id!=$2',
      [username, id]
    )
    if (existing.length) return reply.code(409).send({ error: 'Username band' })
  }

  const { rows } = await db.query(
    `UPDATE users SET
       fullname  = COALESCE($1, fullname),
       username  = COALESCE($2, username)
     WHERE id=$3
     RETURNING id, fullname, username, email, avatar, role, premium_until`,
    [fullname, username, id]
  )
  return reply.send(rows[0])
}

// ─── CHANGE PASSWORD ────────────────────────────────────────────────────────

export async function changePassword(request, reply) {
  const { db } = request.server
  const { id } = request.user
  const { currentPassword, newPassword } = request.body

  const { rows } = await db.query('SELECT password FROM users WHERE id=$1', [id])
  if (rows.length === 0) {
    return reply.code(404).send({ error: 'Foydalanuvchi topilmadi' })
  }

  const valid = await bcryptjs.compare(currentPassword, rows[0].password)
  if (!valid) {
    return reply.code(400).send({ error: 'Joriy parol noto\'g\'ri' })
  }

  const hashed = await bcryptjs.hash(newPassword, 10)
  await db.query('UPDATE users SET password=$1 WHERE id=$2', [hashed, id])

  return reply.send({ message: 'Parol muvaffaqiyatli o\'zgartirildi' })
}

// ─── WATCH HISTORY ─────────────────────────────────────────────────────────
export async function getHistory(request, reply) {
  const { db } = request.server
  const { page = 1, limit = 20 } = request.query
  const offset = (page - 1) * limit

  const { rows } = await db.query(`
    SELECT wh.id, wh.current_time, wh.updated_at,
           wh.movie_id, wh.episode_id,
           COALESCE(m.title, em.title) AS title,
           COALESCE(m.poster, sm.poster) AS poster,
           COALESCE(m.type, 'series') AS type,
           COALESCE(m.duration, e.duration) AS duration
    FROM watch_history wh
    LEFT JOIN movies m ON m.id = wh.movie_id
    LEFT JOIN episodes e ON e.id = wh.episode_id
    LEFT JOIN seasons es ON es.id = e.season_id
    LEFT JOIN movies sm ON sm.id = es.movie_id
    LEFT JOIN LATERAL (
      SELECT COALESCE(sm2.title, '') || ' S' || es2.number || 'E' || e2.number AS title,
             sm2.poster
      FROM episodes e2
      JOIN seasons es2 ON es2.id = e2.season_id
      JOIN movies sm2 ON sm2.id = es2.movie_id
      WHERE e2.id = wh.episode_id
    ) em ON wh.episode_id IS NOT NULL
    WHERE wh.user_id = $1
    ORDER BY wh.updated_at DESC
    LIMIT $2 OFFSET $3
  `, [request.user.id, limit, offset])

  return reply.send(rows)
}

export async function updateHistory(request, reply) {
  const { db } = request.server
  const { movie_id, episode_id, current_time } = request.body
  const { id: user_id } = request.user

  if (movie_id) {
    await db.query(`
      INSERT INTO watch_history (user_id, movie_id, current_time)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, movie_id)
      DO UPDATE SET current_time=$3, updated_at=NOW()
    `, [user_id, movie_id, current_time])
  } else if (episode_id) {
    await db.query(`
      INSERT INTO watch_history (user_id, episode_id, current_time)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, episode_id)
      DO UPDATE SET current_time=$3, updated_at=NOW()
    `, [user_id, episode_id, current_time])
  } else {
    return reply.code(400).send({ error: 'movie_id yoki episode_id yuborilishi shart' })
  }

  return reply.send({ ok: true })
}

// ─── FAVORITES ─────────────────────────────────────────────────────────────
export async function getFavorites(request, reply) {
  const { db } = request.server

  const { rows } = await db.query(`
    SELECT m.id, m.title, m.poster, m.type, m.release_year, m.imdb_rating,
           f.created_at AS added_at
    FROM favorites f
    JOIN movies m ON m.id = f.movie_id
    WHERE f.user_id = $1
    ORDER BY f.created_at DESC
  `, [request.user.id])

  return reply.send(rows)
}

export async function toggleFavorite(request, reply) {
  const { db } = request.server
  const { movie_id } = request.body
  const { id: user_id } = request.user

  const { rows } = await db.query(
    'SELECT id FROM favorites WHERE user_id=$1 AND movie_id=$2',
    [user_id, movie_id]
  )

  if (rows.length) {
    await db.query('DELETE FROM favorites WHERE user_id=$1 AND movie_id=$2', [user_id, movie_id])
    return reply.send({ added: false })
  } else {
    await db.query('INSERT INTO favorites (user_id, movie_id) VALUES ($1,$2)', [user_id, movie_id])
    return reply.send({ added: true })
  }
}

// ─── PLAYLISTS ─────────────────────────────────────────────────────────────
export async function getPlaylists(request, reply) {
  const { db } = request.server

  const { rows } = await db.query(`
    SELECT p.id, p.title, p.is_public, p.created_at,
           COUNT(pm.movie_id) AS movie_count
    FROM playlists p
    LEFT JOIN playlist_movies pm ON pm.playlist_id = p.id
    WHERE p.user_id = $1
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `, [request.user.id])

  return reply.send(rows)
}

export async function createPlaylist(request, reply) {
  const { db } = request.server
  const { title, is_public = false } = request.body

  const { rows } = await db.query(
    'INSERT INTO playlists (user_id, title, is_public) VALUES ($1,$2,$3) RETURNING *',
    [request.user.id, title, is_public]
  )
  return reply.code(201).send(rows[0])
}

export async function addToPlaylist(request, reply) {
  const { db } = request.server
  const { playlist_id, movie_id } = request.body

  // Playlist owner tekshirish
  const { rows } = await db.query(
    'SELECT id FROM playlists WHERE id=$1 AND user_id=$2',
    [playlist_id, request.user.id]
  )
  if (!rows.length) return reply.code(404).send({ error: 'Playlist topilmadi' })

  await db.query(
    `INSERT INTO playlist_movies (playlist_id, movie_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
    [playlist_id, movie_id]
  )
  return reply.send({ ok: true })
}

// ─── PLAYLIST DETAIL ───────────────────────────────────────────────────
export async function getPlaylistDetail(request, reply) {
  const { db } = request.server
  const { id } = request.params

  const { rows: playlists } = await db.query(
    'SELECT * FROM playlists WHERE id=$1 AND user_id=$2',
    [id, request.user.id]
  )
  if (!playlists.length) return reply.code(404).send({ error: 'Playlist topilmadi' })

  const { rows: movies } = await db.query(`
    SELECT m.id, m.title, m.poster, m.type, m.release_year, m.imdb_rating,
           pm.position, pm.added_at
    FROM playlist_movies pm
    JOIN movies m ON m.id = pm.movie_id
    WHERE pm.playlist_id = $1
    ORDER BY pm.position, pm.added_at
  `, [id])

  return reply.send({ ...playlists[0], movies })
}

// ─── DELETE PLAYLIST ───────────────────────────────────────────────────
export async function deletePlaylist(request, reply) {
  const { db } = request.server
  const { id } = request.params

  const { rowCount } = await db.query(
    'DELETE FROM playlists WHERE id=$1 AND user_id=$2',
    [id, request.user.id]
  )
  if (rowCount === 0) return reply.code(404).send({ error: 'Playlist topilmadi' })

  return reply.send({ ok: true })
}

// ─── REMOVE FROM PLAYLIST ──────────────────────────────────────────────
export async function removeFromPlaylist(request, reply) {
  const { db } = request.server
  const { id: playlist_id, movieId: movie_id } = request.params

  // Playlist egasimi tekshirish
  const { rows } = await db.query(
    'SELECT id FROM playlists WHERE id=$1 AND user_id=$2',
    [playlist_id, request.user.id]
  )
  if (!rows.length) return reply.code(404).send({ error: 'Playlist topilmadi' })

  await db.query(
    'DELETE FROM playlist_movies WHERE playlist_id=$1 AND movie_id=$2',
    [playlist_id, movie_id]
  )
  return reply.send({ ok: true })
}
