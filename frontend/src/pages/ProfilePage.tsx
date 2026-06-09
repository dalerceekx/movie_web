import { useState } from 'react'
import { useProfile, useUpdateProfile } from '@/hooks/useFavorites'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { User, Mail, Calendar, Save } from 'lucide-react'
import { Spinner } from '@/components/ui/Spinner'
import { formatDate } from '@/utils/format'
import toast from 'react-hot-toast'
import { validators } from '@/utils/validators'

export function ProfilePage() {
  const { data: user, isLoading } = useProfile()
  const update = useUpdateProfile()
  const [form, setForm] = useState({ username: '', email: '' })
  const [errors, setErrors] = useState<{ username?: string; email?: string }>({})

  if (isLoading || !user) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    )
  }

  if (form.username === '' && form.email === '') {
    setForm({ username: user.username, email: user.email })
  }

  const onSave = () => {
    const e: typeof errors = {}
    const u = validators.username(form.username)
    if (!u.valid) e.username = u.message
    const m = validators.email(form.email)
    if (!m.valid) e.email = m.message
    setErrors(e)
    if (Object.keys(e).length > 0) return

    const changed: { username?: string; email?: string } = {}
    if (form.username !== user.username) changed.username = form.username
    if (form.email !== user.email) changed.email = form.email
    if (Object.keys(changed).length === 0) {
      toast.error('O\'zgarish yo\'q')
      return
    }
    update.mutate(changed)
  }

  return (
    <div className="container-app py-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-white mb-8">Profil</h1>

      <div className="card p-6 md:p-8">
        <div className="flex items-center gap-4 pb-6 mb-6 border-b border-dark-800">
          <div className="w-16 h-16 rounded-full bg-brand-600 flex items-center justify-center text-white text-2xl font-bold">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user.username}</h2>
            <p className="text-sm text-dark-400">{user.email}</p>
            <p className="text-xs text-dark-500 mt-1 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Qo'shilgan: {user.createdAt ? formatDate(user.createdAt) : '—'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <Input
            label="Foydalanuvchi nomi"
            value={form.username}
            onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
            error={errors.username}
            leftIcon={<User className="w-4 h-4" />}
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            error={errors.email}
            leftIcon={<Mail className="w-4 h-4" />}
          />

          <div className="flex justify-end pt-4">
            <Button
              onClick={onSave}
              isLoading={update.isPending}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Saqlash
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
