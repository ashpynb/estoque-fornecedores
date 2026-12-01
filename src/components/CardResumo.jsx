function CardResumo({ titulo, valor, subtitulo, icone: Icone, destaque = 'cyan' }) {
  const cores = {
    cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    red: 'text-red-400 bg-red-500/10 border-red-500/20',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    violet: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
  }

  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{titulo}</p>
          <p className="mt-2 text-3xl font-bold text-white">{valor}</p>
          {subtitulo && (
            <p className="mt-1 text-xs text-slate-400">{subtitulo}</p>
          )}
        </div>

        {Icone && (
          <div className={`rounded-lg border p-2.5 ${cores[destaque] || cores.cyan}`}>
            <Icone className="h-5 w-5" />
          </div>
        )}
      </div>
    </article>
  )
}

export default CardResumo
