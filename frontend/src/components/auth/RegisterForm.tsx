import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { User, Mail, Lock, UserPlus } from 'lucide-react'
import { useRegister } from '@/hooks/useAuth'
import { validators } from '@/utils/validators'
import { ROUTES } from '@/utils/constants'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function RegisterForm() {
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({})
  const register = useRegister()

  const update = <K extends keyof typeof form>(key: K, value: string) => {
    setForm((p) => ({ ...p, [key]: value }))
  }

  const validate = (): boolean => {
    const e: typeof errors = {}
    const f = validators.minLength(form.fullName, 2, "To'liq ism")
    if (!f.valid) e.fullName = f.message
    const u = validators.username(form.username)
    if (!u.valid) e.username = u.message
    const m = validators.email(form.email)
    if (!m.valid) e.email = m.message
    const p = validators.password(form.password)
    if (!p.valid) e.password = p.message
    const c = validators.confirmPassword(form.password, form.confirmPassword)
    if (!c.valid) e.confirmPassword = c.message
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    register.mutate({
      fullname: form.fullName,
      username: form.username,
      email: form.email,
      password: form.password,
    })
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label="To'liq ismingiz"
        autoComplete="name"
        placeholder="Jonibek Qo'ldoshev"
        value={form.fullName}
        onChange={(e) => update('fullName', e.target.value)}
        error={errors.fullName}
        leftIcon={<User className="w-4 h-4" />}
        required
      />
      <Input
        label="Foydalanuvchi nomi"
        autoComplete="username"
        placeholder="john_doe"
        value={form.username}
        onChange={(e) => update('username', e.target.value)}
        error={errors.username}
        leftIcon={<User className="w-4 h-4" />}
        required
      />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="email@example.com"
        value={form.email}
        onChange={(e) => update('email', e.target.value)}
        error={errors.email}
        leftIcon={<Mail className="w-4 h-4" />}
        required
      />
      <Input
        label="Parol"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={form.password}
        onChange={(e) => update('password', e.target.value)}
        error={errors.password}
        leftIcon={<Lock className="w-4 h-4" />}
        hint="Kamida 8 ta belgi"
        required
      />
      <Input
        label="Parolni tasdiqlang"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={form.confirmPassword}
        onChange={(e) => update('confirmPassword', e.target.value)}
        error={errors.confirmPassword}
        leftIcon={<Lock className="w-4 h-4" />}
        required
      />

      <label className="flex items-start gap-2 text-sm text-dark-400 cursor-pointer">
        <input
          type="checkbox"
          required
          className="w-4 h-4 mt-0.5 rounded border-dark-700 bg-dark-800 text-brand-600 focus:ring-brand-500"
        />
        <span>
          Men <span className="text-brand-400 hover:underline">foydalanish shartlari</span>ga roziman
        </span>
      </label>

      <Button
        type="submit"
        isLoading={register.isPending}
        fullWidth
        size="lg"
        leftIcon={<UserPlus className="w-4 h-4" />}
      >
        Ro'yxatdan o'tish
      </Button>

      <p className="text-center text-sm text-dark-400">
        Akauntingiz bormi?{' '}
        <Link to={ROUTES.LOGIN} className="text-brand-400 hover:text-brand-300 font-medium transition">
          Kirish
        </Link>
      </p>
    </form>
  )
}
