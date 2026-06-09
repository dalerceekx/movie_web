import client from './client'

export const uploadApi = {
  async uploadImage(file: File): Promise<{ url: string }> {
    const formData = new FormData()
    formData.append('file', file)
    const { data } = await client.post<{ url: string }>('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  async uploadVideo(file: File, onProgress?: (percent: number) => void): Promise<{ url: string }> {
    const formData = new FormData()
    formData.append('file', file)
    const { data } = await client.post<{ url: string }>('/upload/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total))
        }
      },
    })
    return data
  },
}
