import { createContext, useContext, useState, type ReactNode } from 'react'

interface MenuContextValue {
  aberto: boolean
  abrir: () => void
  fechar: () => void
  alternar: () => void
}

const MenuContext = createContext<MenuContextValue | null>(null)

export function MenuProvider({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false)
  return (
    <MenuContext.Provider
      value={{
        aberto,
        abrir: () => setAberto(true),
        fechar: () => setAberto(false),
        alternar: () => setAberto((v) => !v)
      }}
    >
      {children}
    </MenuContext.Provider>
  )
}

export function useMenu() {
  const ctx = useContext(MenuContext)
  if (!ctx) throw new Error('useMenu deve ser usado dentro de <MenuProvider>')
  return ctx
}
