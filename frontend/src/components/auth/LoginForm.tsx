import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, LogIn, Zap } from 'lucide-react'
import { useLogin } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/authStore'
import { validators } from '@/utils/validators'
import { ROUTES } from '@/utils/constants'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const navigate = useNavigate()
  const login = useLogin()
  const authLogin = useAuthStore((s) => s.login)

  const validate = (): boolean => {
    const e: typeof errors = {}
    const emailRes = validators.email(email)
    if (!emailRes.valid) e.email = emailRes.message
    const pwdRes = validators.password(password)
    if (!pwdRes.valid) e.password = pwdRes.message
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    login.mutate({ email, password })
  }

  // Demo rejim: backend ulanmagan bo'lsa, demo admin sifatida kirish
  const enterDemo = (asAdmin: boolean) => {
    authLogin(
      {
        id: 1,
        username: asAdmin ? 'admin' : 'demo',
        email: asAdmin ? 'admin@kinoplatforma.uz' : 'demo@kinoplatforma.uz',
        role: asAdmin ? 'admin' : 'user',
      },
      'demo-token-' + Date.now()
    )
    if (asAdmin) {
      navigate(ROUTES.ADMIN.DASHBOARD)
    } else {
      navigate(ROUTES.HOME)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="email@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        leftIcon={<Mail className="w-4 h-4" />}
        required
      />
      <Input
        label="Parol"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        leftIcon={<Lock className="w-4 h-4" />}
        required
      />

      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-dark-400 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded border-dark-700 bg-dark-800 text-brand-600 focus:ring-brand-500"
          />
          Eslab qolish
        </label>
        <button
          type="button"
          onClick={() => navigate(ROUTES.LOGIN)}
          className="text-brand-400 hover:text-brand-300 transition"
        >
          Parolni unutdingizmi?
        </button>
      </div>

      <Button
        type="submit"
        isLoading={login.isPending}
        fullWidth
        size="lg"
        leftIcon={<LogIn className="w-4 h-4" />}
      >
        Tizimga kirish
      </Button>

      {/* Demo tugmalar */}
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-dark-700" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-dark-900 px-3 text-dark-500">yoki demo rejimda</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => enterDemo(false)}
          leftIcon={<Zap className="w-3.5 h-3.5" />}
        >
          Demo user
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => enterDemo(true)}
          leftIcon={<Zap className="w-3.5 h-3.5" />}
        >
          Demo admin
        </Button>
      </div>

      <p className="text-center text-sm text-dark-400">
        Akauntingiz yo&apos;qmi?{' '}
        <Link to={ROUTES.REGISTER} className="text-brand-400 hover:text-brand-300 font-medium transition">
          Ro&apos;yxatdan o&apos;ting
        </Link>
      </p>
    </form>
  )
}
