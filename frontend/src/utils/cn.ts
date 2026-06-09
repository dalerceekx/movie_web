import { clsx, type ClassValue } from 'clsx'

/**
 * Klasslarni birlashtirish uchun (clsx o'rniga shartli klasslar)
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
