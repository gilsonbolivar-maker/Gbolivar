import { Settings, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useMenu } from '../context/MenuContext'
import { navItems } from '../nav'

// Menu lateral em "gaveta": desliza da esquerda, cada item é uma caixa
// branca com sombra (mesmo estilo dos cards do resto do app, só que mais
// destacado). Fica por cima de tudo; some ao tocar fora ou num item.
export function SideMenu() {
  const { aberto, fechar } = useMenu()
  const { config } = useData()

  return (
    <>
      <div
        className={`fixed inset-0 z-[60] bg-black/50 transition-opacity ${
          aberto ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={fechar}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-[70] flex w-[78%] max-w-[300px] flex-col bg-brand-50 shadow-2xl transition-transform duration-200 ease-out ${
          aberto ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between px-5 pb-4 pt-6">
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-brand-900">{config.nomeProfissional}</p>
            <p className="truncate text-sm text-brand-700/70">{config.nomeNegocio}</p>
          </div>
          <button
            onClick={fechar}
            className="flex-none rounded-full bg-white p-2 text-brand-700 shadow-sm"
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-2.5 overflow-y-auto px-4 pb-6">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={fechar}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl bg-white p-4 shadow-md transition-colors ${
                  isActive ? 'ring-2 ring-brand-500' : ''
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ${
                      isActive ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-600'
                    }`}
                  >
                    <Icon size={20} />
                  </span>
                  <span className={`font-medium ${isActive ? 'text-brand-900' : 'text-gray-700'}`}>{label}</span>
                </>
              )}
            </NavLink>
          ))}

          <NavLink
            to="/configuracoes"
            onClick={fechar}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl bg-white p-4 shadow-md transition-colors ${
                isActive ? 'ring-2 ring-brand-500' : ''
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ${
                    isActive ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-600'
                  }`}
                >
                  <Settings size={20} />
                </span>
                <span className={`font-medium ${isActive ? 'text-brand-900' : 'text-gray-700'}`}>Configurações</span>
              </>
            )}
          </NavLink>
        </nav>
      </aside>
    </>
  )
}
