import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Field, inputClass } from '../components/Modal'
import { useData } from '../context/DataContext'
import { formatTelefoneInput } from '../utils'

export function Configuracoes() {
  const { config, updateConfig } = useData()
  const [nomeProfissional, setNomeProfissional] = useState(config.nomeProfissional)
  const [nomeNegocio, setNomeNegocio] = useState(config.nomeNegocio)
  const [telefone, setTelefone] = useState(config.telefone)
  const [salvo, setSalvo] = useState(false)

  function salvar() {
    updateConfig({ nomeProfissional, nomeNegocio, telefone })
    setSalvo(true)
    setTimeout(() => setSalvo(false), 2000)
  }

  return (
    <div>
      <div className="sticky top-0 z-30 border-b border-brand-100 bg-brand-50/95 px-5 pb-4 pt-6 backdrop-blur">
        <Link to="/" className="mb-3 inline-flex items-center gap-1 text-sm text-brand-700">
          <ArrowLeft size={16} /> Voltar
        </Link>
        <h1 className="text-xl font-bold text-brand-900">Configurações</h1>
      </div>

      <div className="px-5 py-4">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <Field label="Seu nome">
            <input
              className={inputClass}
              value={nomeProfissional}
              onChange={(e) => setNomeProfissional(e.target.value)}
              placeholder="Ex: Karla Neves"
            />
          </Field>
          <Field label="Nome do negócio">
            <input
              className={inputClass}
              value={nomeNegocio}
              onChange={(e) => setNomeNegocio(e.target.value)}
              placeholder="Ex: Karla Neves Estética"
            />
          </Field>
          <Field label="Telefone de contato">
            <input
              inputMode="numeric"
              className={inputClass}
              value={telefone}
              onChange={(e) => setTelefone(formatTelefoneInput(e.target.value))}
              placeholder="Ex: 11 91234-5678"
            />
          </Field>
          <button onClick={salvar} className="w-full rounded-lg bg-brand-600 py-2.5 font-medium text-white">
            {salvo ? 'Salvo!' : 'Salvar'}
          </button>
        </div>

        <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm text-sm text-gray-500">
          <p className="mb-1 font-medium text-gray-700">Sobre este app</p>
          <p>Todos os dados ficam salvos apenas neste aparelho (não há servidor). Faça backups periódicos exportando os dados, se quiser mantê-los seguros.</p>
        </div>
      </div>
    </div>
  )
}
