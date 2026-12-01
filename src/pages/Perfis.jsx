import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { atualizarPerfil, listarPerfis } from '../api/perfis'
import { useAuth } from '../contexts/AuthContext'
import EstadoCarregamento from '../components/EstadoCarregamento'
import AlertaFeedback from '../components/AlertaFeedback'
import BadgeStatus from '../components/BadgeStatus'

function Perfis() {
  const { usuario } = useAuth()
  const queryClient = useQueryClient()
  const [feedback, setFeedback] = useState({ tipo: '', mensagem: '' })

  const perfisQuery = useQuery({
    queryKey: ['perfis'],
    queryFn: listarPerfis,
  })

  const alterarMutation = useMutation({
    mutationFn: atualizarPerfil,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perfis'] })
      setFeedback({
        tipo: 'sucesso',
        mensagem: 'Perfil de acesso atualizado com sucesso!',
      })
    },
    onError: (err) => {
      setFeedback({
        tipo: 'erro',
        mensagem: err.message || 'Erro ao atualizar perfil.',
      })
    },
  })

  if (perfisQuery.isLoading) {
    return <EstadoCarregamento mensagem="Carregando usuários e perfis..." />
  }

  if (perfisQuery.isError) {
    return (
      <AlertaFeedback
        tipo="erro"
        mensagem={`Erro ao carregar perfis: ${perfisQuery.error.message}`}
      />
    )
  }

  const perfis = perfisQuery.data || []

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Gerenciamento de Perfis
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Defina quem possui permissão de Administrador ou Usuário comum. As
          permissões são validadas também no banco via RLS.
        </p>
      </div>

      <AlertaFeedback
        tipo={feedback.tipo}
        mensagem={feedback.mensagem}
        aoFechar={() => setFeedback({ tipo: '', mensagem: '' })}
      />

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Perfil atual</th>
              <th className="px-4 py-3">Cadastrado em</th>
              <th className="px-4 py-3 text-right">Alterar permissão</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {perfis.map((item) => {
              const ehProprio = item.user_id === usuario?.id
              const proximoPerfil =
                item.perfil === 'admin' ? 'usuario' : 'admin'

              return (
                <tr key={item.id_perfil} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-medium text-white">
                    {item.nome}{' '}
                    {ehProprio && (
                      <span className="text-xs text-cyan-400">(você)</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <BadgeStatus
                      variante={item.perfil}
                      texto={
                        item.perfil === 'admin' ? 'Administrador' : 'Usuário'
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {new Date(item.created_at).toLocaleString('pt-BR')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={ehProprio || alterarMutation.isPending}
                      onClick={() =>
                        alterarMutation.mutate({
                          id_perfil: item.id_perfil,
                          perfil: proximoPerfil,
                        })
                      }
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Tornar {proximoPerfil === 'admin' ? 'Admin' : 'Usuário'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default Perfis
