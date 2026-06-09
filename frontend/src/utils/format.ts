/**
 * Vaqtni formatlash: 3600 -> "1 soat"
 */
export function formatDuration(minutes: number): string {
  if (!minutes || minutes < 0) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} daq`
  if (m === 0) return `${h} soat`
  return `${h} soat ${m} daq`
}

/**
 * Sonlarni qisqartirish: 1500 -> "1.5K", 1500000 -> "1.5M"
 */
export function formatNumber(n: number): string {
  if (n === undefined || n === null) return '0'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

/**
 * Sanani formatlash: ISO -> "12 iyun 2024"
 */
export function formatDate(iso: string | Date, locale = 'uz-UZ'): string {
  if (!iso) return '—'
  try {
    const date = typeof iso === 'string' ? new Date(iso) : iso
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return '—'
  }
}

/**
 * Nisbiy vaqt: "5 daqiqa oldin"
 */
export function timeAgo(iso: string | Date, locale = 'uz-UZ'): string {
  if (!iso) return ''
  const date = typeof iso === 'string' ? new Date(iso) : iso
  const now = new Date()
  const diff = (now.getTime() - date.getTime()) / 1000

  if (diff < 60) return 'hozirgina'
  if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`
  if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`
  if (diff < 604800) return `${Math.floor(diff / 86400)} kun oldin`
  return formatDate(date, locale)
}

/**
 * Reytingni yulduz formatida
 */
export function formatRating(rating: number): string {
  if (!rating) return '0.0'
  return Number(rating).toFixed(1)
}

/**
 * URL slug yasash
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * URL'dan rasm yo'lini olish
 */
export function resolveImageUrl(url?: string | null): string {
  if (!url) return '/placeholder-poster.svg'
  if (url.startsWith('http')) return url
  if (url.startsWith('/')) return `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${url}`
  return url
}

/**
 * Vaqtni "mm:ss" yoki "h:mm:ss" formatiga
 */
export function formatTime(seconds: number): string {
  if (!seconds || seconds < 0) return '0:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${m}:${String(s).padStart(2, '0')}`
}
