import type { LucideIcon } from 'lucide-react'

export function EmptyState({
  icon: Icon,
  title,
  subtitle
}: {
  icon: LucideIcon
  title: string
  subtitle?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-200 py-12 text-center">
      <Icon size={32} className="text-gray-300" />
      <p className="font-medium text-gray-500">{title}</p>
      {subtitle && <p className="max-w-xs text-sm text-gray-400">{subtitle}</p>}
    </div>
  )
}
