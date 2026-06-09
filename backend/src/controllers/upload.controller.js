import { v4 as uuidv4 } from 'uuid'
import path from 'path'

export async function uploadFile(request, reply) {
  const data = await request.file()
  if (!data) {
    return reply.code(400).send({ error: 'Fayl topilmadi' })
  }

  const { minio, bucketName } = request.server
  const ext = path.extname(data.filename)
  const filename = `${uuidv4()}${ext}`

  try {
    await minio.putObject(bucketName, filename, data.file, {
      'Content-Type': data.mimetype
    })

    const endPointUrl = new URL(process.env.S3_ENDPOINT || 'http://localhost:9000')
    const publicUrl = `${endPointUrl.origin}/${bucketName}/${filename}`

    return reply.send({
      message: 'Fayl muvaffaqiyatli yuklandi',
      url: publicUrl,
      filename
    })
  } catch (err) {
    request.log.error(err)
    return reply.code(500).send({ error: 'Fayl yuklashda xatolik yuz berdi' })
  }
}
