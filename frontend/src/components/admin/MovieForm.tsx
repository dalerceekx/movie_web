import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ImageIcon, Save } from 'lucide-react'
import { uploadApi } from '@/api'
import toast from 'react-hot-toast'
import type { Movie, CreateMoviePayload } from '@/types'

interface MovieFormProps {
  initial?: Partial<Movie>
  onSubmit: (payload: CreateMoviePayload) => void
  isLoading?: boolean
  categories: { id: number; name: string }[]
}

export function MovieForm({ initial, onSubmit, isLoading, categories }: MovieFormProps) {
  const [posterPreview, setPosterPreview] = useState<string | null>(initial?.posterUrl || null)
  const [backdropPreview, setBackdropPreview] = useState<string | null>(initial?.backdropUrl || null)
  const [selectedCategories, setSelectedCategories] = useState<number[]>(
    initial?.categories?.map((c) => c.id) || []
  )
  const [castText, setCastText] = useState(initial?.cast?.join(', ') || '')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateMoviePayload>({
    defaultValues: {
      title: initial?.title || '',
      description: initial?.description || '',
      year: initial?.year || new Date().getFullYear(),
      durationMinutes: initial?.durationMinutes || 90,
      country: initial?.country || '',
      director: initial?.director || '',
    },
  })

  const onUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'poster' | 'backdrop'
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const { url } = await uploadApi.uploadImage(file)
      if (type === 'poster') setPosterPreview(url)
      else setBackdropPreview(url)
      toast.success('Rasm yuklandi')
    } catch (err) {
      // Backend ulanmagan bo'lsa preview faqat local
      const localUrl = URL.createObjectURL(file)
      if (type === 'poster') setPosterPreview(localUrl)
      else setBackdropPreview(localUrl)
      toast.success('Rasm tanlandi (backend ulanmagan)')
    }
  }

  const toggleCategory = (id: number) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  const onFormSubmit = (data: CreateMoviePayload) => {
    const payload: CreateMoviePayload = {
      ...data,
      cast: castText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      categoryIds: selectedCategories,
      posterUrl: posterPreview || undefined,
      backdropUrl: backdropPreview || undefined,
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Poster */}
        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">Poster</label>
          <div className="aspect-[2/3] bg-dark-800 border-2 border-dashed border-dark-700 rounded-lg overflow-hidden flex items-center justify-center">
            {posterPreview ? (
              <img src={posterPreview} alt="Poster" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-4">
                <ImageIcon className="w-10 h-10 mx-auto text-dark-500" />
                <p className="text-xs text-dark-500 mt-2">Poster rasmi</p>
              </div>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onUploadImage(e, 'poster')}
            className="hidden"
            id="poster-upload"
          />
          <label htmlFor="poster-upload" className="mt-2 btn-secondary w-full cursor-pointer">
            <ImageIcon className="w-4 h-4" />
            {posterPreview ? 'Almashtirish' : 'Yuklash'}
          </label>
        </div>

        {/* Backdrop */}
        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">Fon rasmi</label>
          <div className="aspect-video bg-dark-800 border-2 border-dashed border-dark-700 rounded-lg overflow-hidden flex items-center justify-center">
            {backdropPreview ? (
              <img src={backdropPreview} alt="Backdrop" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-4">
                <ImageIcon className="w-10 h-10 mx-auto text-dark-500" />
                <p className="text-xs text-dark-500 mt-2">Fon rasmi (16:9)</p>
              </div>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onUploadImage(e, 'backdrop')}
            className="hidden"
            id="backdrop-upload"
          />
          <label htmlFor="backdrop-upload" className="mt-2 btn-secondary w-full cursor-pointer">
            <ImageIcon className="w-4 h-4" />
            {backdropPreview ? 'Almashtirish' : 'Yuklash'}
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Sarlavha"
          {...register('title', { required: 'Sarlavha kerak', minLength: 2 })}
          error={errors.title?.message}
        />
        <Input
          label="Yil"
          type="number"
          {...register('year', { required: true, valueAsNumber: true })}
          error={errors.year?.message}
        />
        <Input
          label="Davomiyligi (daq)"
          type="number"
          {...register('durationMinutes', { required: true, valueAsNumber: true })}
        />
        <Input label="Mamlakat" {...register('country')} />
        <Input label="Rejissyor" {...register('director')} />
        <Input
          label="Aktyorlar (vergul bilan)"
          value={castText}
          onChange={(e) => setCastText(e.target.value)}
          placeholder="Tom Xolland, Zendaya, Mark Rafalo"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-dark-300 mb-2">Tavsif</label>
        <textarea
          {...register('description', { required: 'Tavsif kerak' })}
          rows={4}
          className="input resize-none"
          placeholder="Kino haqida..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-dark-300 mb-2">Kategoriyalar</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => toggleCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                selectedCategories.includes(cat.id)
                  ? 'bg-brand-600 text-white'
                  : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-dark-800">
        <Button type="submit" isLoading={isLoading} leftIcon={<Save className="w-4 h-4" />}>
          Saqlash
        </Button>
      </div>
    </form>
  )
}
