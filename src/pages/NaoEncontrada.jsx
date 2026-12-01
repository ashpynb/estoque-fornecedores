import { Link } from 'react-router-dom'

function NaoEncontrada() {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
      <h1 className="text-3xl font-bold text-red-400">
        Página não encontrada
      </h1>
      <p className="mt-2 text-sm text-slate-400">
        A rota informada não existe nesta aplicação.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-cyan-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-400"
      >
        Voltar para o Início
      </Link>
    </section>
  )
}

export default NaoEncontrada
