import { Camera, X } from 'lucide-react'
import { useRef } from 'react'

interface PhotoCaptureProps {
  label: string
  value?: string
  onChange: (dataUrl: string | undefined) => void
}

function resizeImage(file: File, maxSize = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        let { width, height } = img
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width)
            width = maxSize
          } else {
            width = Math.round((width * maxSize) / height)
            height = maxSize
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('Sem contexto de canvas'))
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}

// Campo de foto: toca a câmera do aparelho (ou galeria) e guarda a imagem
// já redimensionada, em base64, direto no IndexedDB — sem depender de servidor.
export function PhotoCapture({ label, value, onChange }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await resizeImage(file)
      onChange(dataUrl)
    } catch {
      // se der erro ao processar, simplesmente não atualiza a foto
    } finally {
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="mb-4">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      {value ? (
        <div className="relative inline-block">
          <img src={value} alt={label} className="h-28 w-28 rounded-xl object-cover border border-gray-200" />
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white shadow"
            aria-label="Remover foto"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-28 w-28 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-brand-400 hover:text-brand-500"
        >
          <Camera size={24} />
          <span className="text-xs">Tirar foto</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  )
}
