import { Film } from 'lucide-react'
import { RegisterForm } from '@/components/auth/RegisterForm'

export function RegisterPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center container-app py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center mx-auto mb-4">
            <Film className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Ro'yxatdan o'tish</h1>
          <p className="text-dark-400 mt-2">Yangi akaunt yarating</p>
        </div>
        <div className="card p-6 md:p-8">
          <RegisterForm />
        </div>
      </div>
    </div>
  )
}
