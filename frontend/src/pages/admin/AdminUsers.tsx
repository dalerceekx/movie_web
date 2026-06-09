import { useState } from 'react'
import { Search, Shield, ShieldOff, Mail, Calendar } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { adminApi } from '@/api'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { formatDate } from '@/utils/format'
import type { User } from '@/types'

export function AdminUsers() {
  const [search, setSearch] = useState('')
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', search],
    queryFn: () => adminApi.getUsers(1, 50),
  })

  const toggleRole = useMutation({
    mutationFn: ({ id, role }: { id: number; role: 'user' | 'admin' }) =>
      adminApi.updateUser(id, { role }),
    onSuccess: () => {
      toast.success('Foydalanuvchi yangilandi')
      qc.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
  })

  const del = useMutation({
    mutationFn: adminApi.deleteUser,
    onSuccess: () => {
      toast.success("Foydalanuvchi o'chirildi")
      qc.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
  })

  const users: User[] = data?.users || []
  const filtered = users.filter(
    (u) =>
      !search ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Foydalanuvchilar</h1>
          <p className="text-dark-400 text-sm mt-1">{users.length} ta foydalanuvchi</p>
        </div>
      </div>

      <div className="card p-4">
        <Input
          placeholder="Username yoki email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      {isLoading ? (
        <p className="text-dark-500 text-center py-10">Yuklanmoqda...</p>
      ) : filtered.length === 0 ? (
        <p className="text-dark-500 text-center py-10">Foydalanuvchilar topilmadi</p>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-800 text-dark-300 text-xs uppercase">
                <tr>
                  <th className="text-left p-3">Foydalanuvchi</th>
                  <th className="text-left p-3 hidden md:table-cell">Email</th>
                  <th className="text-left p-3 hidden lg:table-cell">Sana</th>
                  <th className="text-left p-3">Rol</th>
                  <th className="text-right p-3">Amallar</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr
                    key={u.id}
                    className="border-t border-dark-800 hover:bg-dark-800/50 transition"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                          {u.username.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm text-white font-medium">{u.username}</span>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-dark-400 hidden md:table-cell">
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {u.email}
                      </div>
                    </td>
                    <td className="p-3 text-xs text-dark-500 hidden lg:table-cell">
                      {u.createdAt && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(u.createdAt)}
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${
                          u.role === 'admin'
                            ? 'bg-brand-600/20 text-brand-400'
                            : 'bg-dark-700 text-dark-300'
                        }`}
                      >
                        {u.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() =>
                            toggleRole.mutate({
                              id: u.id,
                              role: u.role === 'admin' ? 'user' : 'admin',
                            })
                          }
                          className="p-1.5 rounded bg-dark-800 hover:bg-dark-700 text-dark-300"
                          title={u.role === 'admin' ? "Adminlikdan olish" : 'Admin qilish'}
                        >
                          {u.role === 'admin' ? (
                            <ShieldOff className="w-3.5 h-3.5" />
                          ) : (
                            <Shield className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`"${u.username}" ni o'chirishni xohlaysizmi?`)) {
                              del.mutate(u.id)
                            }
                          }}
                          className="p-1.5 rounded bg-red-600/10 hover:bg-red-600/20 text-red-400"
                        >
                          O'chirish
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
