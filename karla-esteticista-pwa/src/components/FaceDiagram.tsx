import type { ReactNode } from 'react'
import mapaFacial from '../assets/mapa-facial.jpg'

// Imagem de referência de um rosto com as zonas de aplicação já demarcadas
// por cor (testa, glabela, região dos olhos, nariz/bochecha, perioral,
// mandíbula/queixo) — usada como base para marcar visualmente cada ponto
// de aplicação (ex: botox).
export function FaceDiagram({
  onPick,
  children
}: {
  onPick?: (xPercent: number, yPercent: number) => void
  children?: ReactNode
}) {
  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!onPick) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    onPick(Math.min(99, Math.max(1, x)), Math.min(99, Math.max(1, y)))
  }

  return (
    <div
      className={`relative w-full select-none overflow-hidden rounded-xl bg-brand-50 ${onPick ? 'cursor-crosshair' : ''}`}
      style={{ aspectRatio: '900 / 986' }}
      onClick={handleClick}
    >
      <img
        src={mapaFacial}
        alt="Mapa facial com as zonas de aplicação"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
      {children}
    </div>
  )
}
