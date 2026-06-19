import crypto from 'crypto'

export default async function streamRoutes(fastify) {

  // GET /api/stream/signed-url?movie_id=...&quality=1080p
  // Video URL ni signed qilish - unauthorized tarqatishga qarshi
  fastify.get('/signed-url', {
    onRequest: [fastify.authenticate],
    schema: {
      querystring: {
        type: 'object',
        anyOf: [
          { required: ['movie_id'] },
          { required: ['episode_id'] }
        ],
        properties: {
          movie_id:   { type: 'string', format: 'uuid' },
          episode_id: { type: 'string', format: 'uuid' },
          quality:    { type: 'string', enum: ['480p', '720p', '1080p', '4k'], default: '720p' }
        }
      }
    }
  }, async (request, reply) => {
    const { db } = request.server
    const { movie_id, episode_id, quality } = request.query

    // Premium tekshiruvi
    let isPremiumContent = false
    if (movie_id) {
      const { rows } = await db.query('SELECT is_premium FROM movies WHERE id=$1', [movie_id])
      if (rows.length) isPremiumContent = rows[0].is_premium
    } else if (episode_id) {
      const { rows } = await db.query(`
        SELECT m.is_premium FROM episodes e
        JOIN seasons s ON s.id = e.season_id
        JOIN movies m ON m.id = s.movie_id
        WHERE e.id = $1
      `, [episode_id])
      if (rows.length) isPremiumContent = rows[0].is_premium
    }

    if (isPremiumContent) {
      const isPremiumUser = request.user.premium_until &&
                            new Date(request.user.premium_until) > new Date()
      if (!isPremiumUser && request.user.role !== 'admin') {
        return reply.code(403).send({
          error: 'Premium kerak',
          message: 'Bu kontent faqat premium foydalanuvchilar uchun'
        })
      }
    }

    let sourceRow
    if (movie_id) {
      const { rows } = await db.query(
        'SELECT hls_url, url FROM video_sources WHERE movie_id=$1 AND quality=$2',
        [movie_id, quality]
      )
      sourceRow = rows[0]
    } else if (episode_id) {
      const { rows } = await db.query(
        'SELECT hls_url, url FROM episode_sources WHERE episode_id=$1 AND quality=$2',
        [episode_id, quality]
      )
      sourceRow = rows[0]
    }

    if (!sourceRow) {
      return reply.code(404).send({ error: 'Video manba topilmadi' })
    }

    // Signed token (1 soat amal qiladi)
    const expiresAt = Math.floor(Date.now() / 1000) + 3600
    const payload = `${request.user.id}:${movie_id || episode_id}:${expiresAt}`
    const signature = crypto
      .createHmac('sha256', process.env.JWT_ACCESS_SECRET)
      .update(payload)
      .digest('hex')

    return reply.send({
      url:        sourceRow.hls_url || sourceRow.url,
      expires_at: expiresAt,
      signature,
      watermark: {
        user_id:  request.user.id,
        username: request.user.username || request.user.email
      }
    })
  })
}
