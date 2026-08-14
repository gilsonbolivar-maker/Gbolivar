import { Eye, EyeOff, Menu, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useData } from '../context/DataContext'
import { useMenu } from '../context/MenuContext'

export function PageHeader({
  title,
  subtitle,
  action
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  const { valoresOcultos, toggleValoresOcultos } = useData()
  const { abrir } = useMenu()

  return (
    <div className="sticky top-0 z-30 border-b border-brand-100 bg-brand-50/95 px-5 pb-4 pt-6 backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <button
            onClick={abrir}
            className="mt-0.5 flex-none rounded-full bg-white p-2 text-brand-700 shadow-sm"
            aria-label="Abrir menu"
          >
            <Menu size={18} />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-brand-900">{title}</h1>
            {subtitle && <p className="truncate text-sm text-brand-700/70">{subtitle}</p>}
          </div>
        </div>
        <div className="flex flex-none items-center gap-2">
          {action}
          <button
            onClick={toggleValoresOcultos}
            className="rounded-full bg-white p-2 text-brand-700 shadow-sm"
            aria-label={valoresOcultos ? 'Mostrar valores' : 'Ocultar valores'}
            title={valoresOcultos ? 'Mostrar valores' : 'Ocultar valores'}
          >
            {valoresOcultos ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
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
