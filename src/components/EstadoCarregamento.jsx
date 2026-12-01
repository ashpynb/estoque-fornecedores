import { Loader2 } from 'lucide-react'

function EstadoCarregamento({ mensagem = 'Carregando dados...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-10 text-slate-300">
      <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
      <p className="text-sm">{mensagem}</p>
    </div>
  )
}

export default EstadoCarregamento
