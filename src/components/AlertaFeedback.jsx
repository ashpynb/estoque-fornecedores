import { AlertCircle, CheckCircle2, X } from 'lucide-react'

function AlertaFeedback({ tipo = 'erro', mensagem, aoFechar }) {
  if (!mensagem) return null

  const estilos =
    tipo === 'sucesso'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
      : 'border-red-500/40 bg-red-500/10 text-red-300'

  const Icone = tipo === 'sucesso' ? CheckCircle2 : AlertCircle

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${estilos}`}
    >
      <div className="flex items-start gap-2.5">
        <Icone className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{mensagem}</span>
      </div>

      {aoFechar && (
        <button
          type="button"
          onClick={aoFechar}
          className="rounded p-0.5 opacity-75 transition hover:opacity-100"
          aria-label="Fechar alerta"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

export default AlertaFeedback
