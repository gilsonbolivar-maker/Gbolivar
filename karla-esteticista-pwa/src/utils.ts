export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// Usado onde quer que um valor em R$ apareça na tela: quando o modo
// "ocultar valores" está ligado, mostra asteriscos no lugar do número.
export function displayCurrency(value: number, oculto: boolean): string {
  return oculto ? 'R$ ••••' : formatCurrency(value)
}

export function formatDateBR(iso: string): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  if (!y || !m || !d) return iso
  return `${d}/${m}/${y}`
}

export function todayISO(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function isSameMonth(iso: string, ref = new Date()): boolean {
  if (!iso) return false
  const d = new Date(iso + 'T00:00:00')
  return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear()
}

// Formata telefone enquanto a pessoa digita: DDD separado por espaço,
// hífen antes dos 4 últimos dígitos — ex: "77 99811-4047".
// Funciona tanto para celular (9 dígitos) quanto fixo (8 dígitos).
export function formatTelefoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11)
  const ddd = digits.slice(0, 2)
  const resto = digits.slice(2)
  if (digits.length <= 2) return ddd
  if (resto.length <= 4) return `${ddd} ${resto}`
  return `${ddd} ${resto.slice(0, resto.length - 4)}-${resto.slice(-4)}`
}
