import { cn } from '@/utils/cn'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeMap = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-3',
  xl: 'h-12 w-12 border-4',
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <div
      className={cn(
        'inline-block animate-spin rounded-full border-brand-500 border-t-transparent',
        sizeMap[size],
        className
      )}
      role="status"
      aria-label="Yuklanmoqda"
    />
  )
}

export function FullPageSpinner() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="xl" />
        <p className="text-dark-400">Yuklanmoqda...</p>
      </div>
    </div>
  )
}
