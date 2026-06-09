import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from '@/hooks/useCategories'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import toast from 'react-hot-toast'
import type { Category } from '@/types'

export function AdminCategories() {
  const { data: categories = [], isLoading } = useCategories()
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const remove = useDeleteCategory()

  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [form, setForm] = useState({ name: '', description: '', icon: '🎬' })

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', description: '', icon: '🎬' })
    setShowModal(true)
  }

  const openEdit = (cat: Category) => {
    setEditing(cat)
    setForm({ name: cat.name, description: cat.description || '', icon: cat.icon || '🎬' })
    setShowModal(true)
  }

  const onSubmit = () => {
    if (!form.name.trim()) {
      toast.error('Nom kerak')
      return
    }
    if (editing) {
      update.mutate(
        { id: editing.id, payload: form },
        {
          onSuccess: () => {
            setShowModal(false)
          },
        }
      )
    } else {
      create.mutate(form, {
        onSuccess: () => {
          setShowModal(false)
          setForm({ name: '', description: '', icon: '🎬' })
        },
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Kategoriyalar</h1>
          <p className="text-dark-400 text-sm mt-1">{categories.length} ta kategoriya</p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="w-4 h-4" />}>
          Yangi kategoriya
        </Button>
      </div>

      {isLoading ? (
        <p className="text-dark-500">Yuklanmoqda...</p>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-dark-800 text-dark-300 text-xs uppercase">
              <tr>
                <th className="text-left p-3">Belgi</th>
                <th className="text-left p-3">Nomi</th>
                <th className="text-left p-3 hidden md:table-cell">Slug</th>
                <th className="text-left p-3 hidden lg:table-cell">Tavsif</th>
                <th className="text-right p-3">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr
                  key={cat.id}
                  className="border-t border-dark-800 hover:bg-dark-800/50 transition"
                >
                  <td className="p-3 text-2xl">{cat.icon}</td>
                  <td className="p-3 text-white font-medium">{cat.name}</td>
                  <td className="p-3 text-dark-400 hidden md:table-cell text-sm">{cat.slug}</td>
                  <td className="p-3 text-dark-400 hidden lg:table-cell text-sm line-clamp-1">
                    {cat.description}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(cat)}
                        className="p-1.5 rounded bg-dark-800 hover:bg-dark-700 text-dark-300"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`"${cat.name}" ni o'chirishni xohlaysizmi?`)) {
                            remove.mutate(cat.id)
                          }
                        }}
                        className="p-1.5 rounded bg-red-600/10 hover:bg-red-600/20 text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'}
      >
        <div className="space-y-4">
          <Input
            label="Belgi (emoji yoki icon)"
            value={form.icon}
            onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
            maxLength={2}
          />
          <Input
            label="Nomi"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-1.5">Tavsif</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              rows={3}
              className="input resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="ghost" onClick={() => setShowModal(false)}>
              Bekor qilish
            </Button>
            <Button onClick={onSubmit} isLoading={create.isPending || update.isPending}>
              Saqlash
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
