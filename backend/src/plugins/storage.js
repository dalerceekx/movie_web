import fp from 'fastify-plugin'
import * as Minio from 'minio'

export const storagePlugin = fp(async (fastify) => {
  const endPointUrl = new URL(process.env.S3_ENDPOINT || 'http://localhost:9000')
  const port = endPointUrl.port ? parseInt(endPointUrl.port, 10) : (endPointUrl.protocol === 'https:' ? 443 : 80)
  
  const minioClient = new Minio.Client({
    endPoint: endPointUrl.hostname,
    port: port,
    useSSL: endPointUrl.protocol === 'https:',
    accessKey: process.env.S3_ACCESS_KEY || 'minioadmin',
    secretKey: process.env.S3_SECRET_KEY || 'minioadmin'
  })

  const bucketName = process.env.S3_BUCKET || 'kinoplatforma'

  // Ensure bucket exists and has public read policy
  try {
    const exists = await minioClient.bucketExists(bucketName)
    if (!exists) {
      await minioClient.makeBucket(bucketName)
      
      const policy = {
        Version: '2012-10-17',
        Statement: [
          {
            Action: ['s3:GetObject'],
            Effect: 'Allow',
            Principal: '*',
            Resource: [`arn:aws:s3:::${bucketName}/*`]
          }
        ]
      }
      await minioClient.setBucketPolicy(bucketName, JSON.stringify(policy))
      fastify.log.info(`✅ Bucket ${bucketName} created with public read policy`)
    } else {
      fastify.log.info(`✅ MinIO connected, bucket: ${bucketName}`)
    }
  } catch (err) {
    fastify.log.error('MinIO bucket init error:', err)
  }

  fastify.decorate('minio', minioClient)
  fastify.decorate('bucketName', bucketName)
})
