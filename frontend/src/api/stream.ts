import client from './client'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const streamApi = {
  /**
   * Video playlist (.m3u8) URL — HLS player uchun
   */
  getPlaylistUrl(movieId: number | string): string {
    return `${API_URL}/api/stream/${movieId}/playlist.m3u8`
  },

  /**
   * Video segment URL
   */
  getSegmentUrl(movieId: number | string, segment: string): string {
    return `${API_URL}/api/stream/${movieId}/${segment}`
  },

  /**
   * Subtitle (.vtt) URL
   */
  getSubtitleUrl(movieId: number | string, lang = 'uz'): string {
    return `${API_URL}/api/stream/${movieId}/subtitles/${lang}.vtt`
  },

  /**
   * Ko'rish progressini backendga yuborish
   */
  async updateProgress(
    movieId: number | string,
    positionSeconds: number,
    durationSeconds: number
  ): Promise<void> {
    try {
      await client.post('/stream/progress', {
        movieId,
        position: positionSeconds,
        duration: durationSeconds,
      })
    } catch (e) {
      // Progress sync xatoligi sezilmas bo'lishi kerak
      console.warn('Progress sync xatoligi:', e)
    }
  },
}
