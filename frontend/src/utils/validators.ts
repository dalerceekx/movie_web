export interface ValidationResult {
  valid: boolean
  message?: string
}

export const validators = {
  email(value: string): ValidationResult {
    if (!value) return { valid: false, message: 'Email kiritilishi shart' }
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!re.test(value)) return { valid: false, message: "Email noto'g'ri formatda" }
    return { valid: true }
  },

  username(value: string): ValidationResult {
    if (!value) return { valid: false, message: 'Foydalanuvchi nomi kiritilishi shart' }
    if (value.length < 3) return { valid: false, message: 'Kamida 3 ta belgi' }
    if (value.length > 30) return { valid: false, message: "Ko'pi bilan 30 ta belgi" }
    if (!/^[a-zA-Z0-9_]+$/.test(value)) {
      return { valid: false, message: 'Faqat harflar, raqamlar va pastki chiziq' }
    }
    return { valid: true }
  },

  password(value: string): ValidationResult {
    if (!value) return { valid: false, message: 'Parol kiritilishi shart' }
    if (value.length < 8) return { valid: false, message: 'Kamida 8 ta belgi' }
    return { valid: true }
  },

  confirmPassword(password: string, confirm: string): ValidationResult {
    if (!confirm) return { valid: false, message: 'Parolni tasdiqlang' }
    if (password !== confirm) return { valid: false, message: 'Parollar mos kelmaydi' }
    return { valid: true }
  },

  required(value: string, fieldName = 'Bu maydon'): ValidationResult {
    if (!value || !value.trim()) {
      return { valid: false, message: `${fieldName} kiritilishi shart` }
    }
    return { valid: true }
  },

  minLength(value: string, min: number, fieldName = 'Bu maydon'): ValidationResult {
    if (value.length < min) {
      return { valid: false, message: `${fieldName} kamida ${min} ta belgi bo'lishi kerak` }
    }
    return { valid: true }
  },

  maxLength(value: string, max: number, fieldName = 'Bu maydon'): ValidationResult {
    if (value.length > max) {
      return { valid: false, message: `${fieldName} ko'pi bilan ${max} ta belgi bo'lishi mumkin` }
    }
    return { valid: true }
  },

  year(value: number | string): ValidationResult {
    const y = Number(value)
    if (!y || isNaN(y)) return { valid: false, message: 'Yil noto\'g\'ri' }
    if (y < 1900 || y > new Date().getFullYear() + 5) {
      return { valid: false, message: 'Yil 1900 dan katta bo\'lishi kerak' }
    }
    return { valid: true }
  },
}
