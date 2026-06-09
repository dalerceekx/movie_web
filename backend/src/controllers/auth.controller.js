import bcryptjs from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import crypto from 'crypto'

// Helper: token hash (Redis/DB da saqlash uchun)
const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex')

// ─── REGISTER ──────────────────────────────────────────────────────────────
export async function register(request, reply) {
  const { fullname, username, email, password } = request.body
  const { db } = request.server

  // Email yoki username mavjudmi?
  const { rows: existing } = await db.query(
    'SELECT id FROM users WHERE email=$1 OR username=$2',
    [email, username]
  )
  if (existing.length > 0) {
    return reply.code(409).send({ error: 'Email yoki username band' })
  }

  const hashedPassword = await bcryptjs.hash(password, 10)

  const { rows } = await db.query(
    `INSERT INTO users (fullname, username, email, password)
     VALUES ($1, $2, $3, $4)
     RETURNING id, fullname, username, email, role, created_at`,
    [fullname, username, email, hashedPassword]
  )

  const user = rows[0]
  const tokens = await generateTokens(request, user)

  return reply.code(201).send({ user, ...tokens })
}

// ─── LOGIN ─────────────────────────────────────────────────────────────────
export async function login(request, reply) {
  const { email, password } = request.body
  const { db } = request.server

  const { rows } = await db.query(
    'SELECT * FROM users WHERE email=$1',
    [email]
  )
  const user = rows[0]

  if (!user || !user.password) {
    return reply.code(401).send({ error: 'Email yoki parol noto\'g\'ri' })
  }

  if (user.is_banned) {
    return reply.code(403).send({ error: 'Akkaunt bloklangan' })
  }

  const valid = await bcryptjs.compare(password, user.password)
  if (!valid) {
    return reply.code(401).send({ error: 'Email yoki parol noto\'g\'ri' })
  }

  const { password: _, ...safeUser } = user
  const tokens = await generateTokens(request, safeUser)

  return reply.send({ user: safeUser, ...tokens })
}

// ─── REFRESH TOKEN ──────────────────────────────────────────────────────────
export async function refresh(request, reply) {
  const { refreshToken } = request.body
  const { db } = request.server

  if (!refreshToken) {
    return reply.code(400).send({ error: 'Refresh token kerak' })
  }

  const tokenHash = hashToken(refreshToken)
  const { rows } = await db.query(
    `SELECT rt.*, u.id as uid, u.email, u.role, u.fullname, u.username, u.premium_until
     FROM refresh_tokens rt
     JOIN users u ON u.id = rt.user_id
     WHERE rt.token_hash=$1 AND rt.expires_at > NOW()`,
    [tokenHash]
  )

  if (rows.length === 0) {
    return reply.code(401).send({ error: 'Refresh token yaroqsiz' })
  }

  const row = rows[0]

  // Old token'ni o'chirish (rotation)
  await db.query('DELETE FROM refresh_tokens WHERE token_hash=$1', [tokenHash])

  const user = {
    id: row.uid,
    email: row.email,
    role: row.role,
    fullname: row.fullname,
    username: row.username,
    premium_until: row.premium_until
  }

  const tokens = await generateTokens(request, user)
  return reply.send(tokens)
}

// ─── LOGOUT ────────────────────────────────────────────────────────────────
export async function logout(request, reply) {
  const { refreshToken } = request.body
  const { db } = request.server

  if (refreshToken) {
    const tokenHash = hashToken(refreshToken)
    await db.query('DELETE FROM refresh_tokens WHERE token_hash=$1', [tokenHash])
  }

  return reply.send({ message: 'Muvaffaqiyatli chiqildi' })
}

// ─── ME (current user) ─────────────────────────────────────────────────────
export async function me(request, reply) {
  const { db } = request.server
  const { id } = request.user

  const { rows } = await db.query(
    `SELECT id, fullname, username, email, avatar, role, premium_until, created_at
     FROM users WHERE id=$1`,
    [id]
  )

  if (rows.length === 0) {
    return reply.code(404).send({ error: 'Foydalanuvchi topilmadi' })
  }

  return reply.send({ user: rows[0] })
}

// ─── HELPERS ───────────────────────────────────────────────────────────────
async function generateTokens(request, user) {
  const { db } = request.server

  const accessToken = request.server.jwt.sign({
    id:            user.id,
    email:         user.email,
    role:          user.role,
    premium_until: user.premium_until
  })

  const refreshTokenRaw = uuidv4() + '-' + uuidv4()
  const tokenHash = hashToken(refreshTokenRaw)
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days

  await db.query(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1,$2,$3)',
    [user.id, tokenHash, expiresAt]
  )

  return {
    accessToken,
    refreshToken: refreshTokenRaw,
    expiresIn: 15 * 60 // 15 minutes in seconds
  }
}
