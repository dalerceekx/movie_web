import { uploadFile } from '../controllers/upload.controller.js'

export default async function uploadRoutes(fastify) {
  // Fayl yuklash faqat ro'yxatdan o'tgan userlar (yoki adminlar) uchun
  fastify.addHook('onRequest', fastify.authenticate)

  fastify.post('/', uploadFile)
}
