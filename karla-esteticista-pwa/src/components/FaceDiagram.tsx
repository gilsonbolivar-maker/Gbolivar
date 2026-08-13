import type { ReactNode } from 'react'

// Diagrama esquemático de um rosto (vista frontal), usado como base para
// marcar visualmente pontos de aplicação (ex: botox). É ilustrativo, não
// uma foto — propositalmente neutro, sem gênero/etnia definidos.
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
      style={{ aspectRatio: '3 / 4' }}
      onClick={handleClick}
    >
      <svg viewBox="0 0 300 400" className="pointer-events-none absolute inset-0 h-full w-full">
        {/* contorno do rosto */}
        <path
          d="M150 20 C90 20 55 70 55 140 C55 200 65 250 90 300 C110 335 130 365 150 380 C170 365 190 335 210 300 C235 250 245 200 245 140 C245 70 210 20 150 20 Z"
          fill="#fff"
          stroke="#f9a8d4"
          strokeWidth="3"
        />
        {/* orelhas */}
        <path d="M55 150 C40 150 35 175 45 190 C50 197 58 197 58 188" fill="#fff" stroke="#f9a8d4" strokeWidth="2.5" />
        <path d="M245 150 C260 150 265 175 255 190 C250 197 242 197 242 188" fill="#fff" stroke="#f9a8d4" strokeWidth="2.5" />
        {/* linha do cabelo */}
        <path
          d="M62 100 C75 55 105 25 150 25 C195 25 225 55 238 100"
          fill="none"
          stroke="#f9a8d4"
          strokeWidth="2.5"
          strokeDasharray="1 8"
          strokeLinecap="round"
        />
        {/* sobrancelhas */}
        <path d="M92 145 C105 135 125 135 138 142" fill="none" stroke="#f472b6" strokeWidth="4" strokeLinecap="round" />
        <path d="M162 142 C175 135 195 135 208 145" fill="none" stroke="#f472b6" strokeWidth="4" strokeLinecap="round" />
        {/* olhos */}
        <path d="M97 165 C107 158 125 158 135 165 C125 172 107 172 97 165 Z" fill="#fff" stroke="#f472b6" strokeWidth="2.5" />
        <path d="M165 165 C175 158 193 158 203 165 C193 172 175 172 165 165 Z" fill="#fff" stroke="#f472b6" strokeWidth="2.5" />
        <circle cx="116" cy="165" r="4" fill="#f472b6" />
        <circle cx="184" cy="165" r="4" fill="#f472b6" />
        {/* nariz */}
        <path d="M150 175 C147 195 143 210 135 222 C142 228 158 228 165 222 C157 210 153 195 150 175 Z" fill="none" stroke="#f9a8d4" strokeWidth="2.5" />
        {/* boca */}
        <path d="M120 255 C133 262 167 262 180 255 C167 268 133 268 120 255 Z" fill="#fbcfe8" stroke="#f472b6" strokeWidth="2.5" />
        {/* queixo (guia) */}
        <path d="M130 300 C140 306 160 306 170 300" fill="none" stroke="#f9a8d4" strokeWidth="1.5" strokeDasharray="1 6" strokeLinecap="round" />
        {/* pescoço */}
        <path d="M120 355 L120 400 M180 355 L180 400" stroke="#f9a8d4" strokeWidth="2.5" fill="none" />
      </svg>
      {children}
    </div>
  )
}
