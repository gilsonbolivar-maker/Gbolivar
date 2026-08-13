import { Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export function PageHeader({
  title,
  subtitle,
  action
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="sticky top-0 z-30 border-b border-brand-100 bg-brand-50/95 px-5 pb-4 pt-6 backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-brand-900">{title}</h1>
          {subtitle && <p className="text-sm text-brand-700/70">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {action}
          <Link
            to="/configuracoes"
            className="rounded-full bg-white p-2 text-brand-700 shadow-sm"
            aria-label="Configurações"
          >
            <Settings size={18} />
          </Link>
        </div>
      </div>
    </div>
  )
}
