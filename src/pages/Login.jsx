import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Boxes, Loader2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabaseConfigurado } from '../lib/supabase'
import AlertaFeedback from '../components/AlertaFeedback'

function Login() {
  const { usuario, entrar, cadastrar } = useAuth()
  const navigate = useNavigate()

  const [modoCadastro, setModoCadastro] = useState(false)
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  if (usuario) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setSucesso('')
    setEnviando(true)

    try {
      if (modoCadastro) {
        if (!nome.trim()) {
          throw new Error('Informe seu nome completo.')
        }
        const dados = await cadastrar({ nome: nome.trim(), email, password })
        if (dados.session) {
          navigate('/')
        } else {
          setSucesso(
            'Conta criada! Se o Supabase exigir confirmação por e-mail, confirme sua caixa de entrada e faça login.'
          )
          setModoCadastro(false)
        }
      } else {
        await entrar({ email, password })
        navigate('/')
      }
    } catch (err) {
      setErro(err.message || 'Não foi possível concluir a autenticação.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500 text-slate-950">
            <Boxes className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">EstoquePro</h1>
            <p className="text-xs text-slate-400">
              Sistema de Controle de Estoque e Fornecedores
            </p>
          </div>
        </div>

        {!supabaseConfigurado && (
          <div className="mt-5">
            <AlertaFeedback
              tipo="erro"
              mensagem="Configure o arquivo .env com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para ativar login e banco de dados."
            />
          </div>
        )}

        <div className="mt-6 flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => {
              setModoCadastro(false)
              setErro('')
              setSucesso('')
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
              !modoCadastro
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setModoCadastro(true)
              setErro('')
              setSucesso('')
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
              modoCadastro
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Criar conta
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <AlertaFeedback tipo="erro" mensagem={erro} aoFechar={() => setErro('')} />
          <AlertaFeedback
            tipo="sucesso"
            mensagem={sucesso}
            aoFechar={() => setSucesso('')}
          />
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {modoCadastro && (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">
                Nome completo
              </label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Ash Machado Costa"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">
              Senha
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={enviando || !supabaseConfigurado}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
            {modoCadastro ? 'Cadastrar' : 'Entrar no sistema'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          O primeiro usuário cadastrado recebe automaticamente o perfil{' '}
          <span className="font-semibold text-violet-300">Administrador</span>. Os
          demais entram como{' '}
          <span className="font-semibold text-sky-300">Usuário</span>.
        </p>
      </div>
    </div>
  )
}

export default Login
