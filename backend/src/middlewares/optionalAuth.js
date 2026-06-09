import fp from 'fastify-plugin'

// Bu middleware: token bo'lsa parse qiladi, bo'lmasa xato bermaydi
// Premium kontent uchun request.user tekshiriladi
export const optionalAuthPlugin = fp(async (fastify) => {
  fastify.decorate('optionalAuth', async (request) => {
    try {
      await request.jwtVerify()
    } catch {
      request.user = null
    }
  })
})
