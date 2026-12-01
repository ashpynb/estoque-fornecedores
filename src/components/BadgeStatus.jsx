const ESTILOS = {
  ativo: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  inativo: 'bg-slate-700/40 text-slate-400 border-slate-600/40',
  entrada: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  saida: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  baixo: 'bg-red-500/15 text-red-300 border-red-500/30',
  normal: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  admin: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  usuario: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
}

function BadgeStatus({ variante = 'normal', texto }) {
  const classe = ESTILOS[variante] || ESTILOS.normal

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${classe}`}
    >
      {texto}
    </span>
  )
}

export default BadgeStatus
