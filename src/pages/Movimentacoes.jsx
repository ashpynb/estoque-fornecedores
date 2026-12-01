import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDownCircle, ArrowUpCircle, Trash2 } from 'lucide-react'
import {
  excluirMovimentacao,
  listarMovimentacoes,
  registrarMovimentacao,
} from '../api/movimentacoes'
import { listarProdutos } from '../api/produtos'
import { useAuth } from '../contexts/AuthContext'
import EstadoCarregamento from '../components/EstadoCarregamento'
import AlertaFeedback from '../components/AlertaFeedback'
import BadgeStatus from '../components/BadgeStatus'

function Movimentacoes() {
  const { usuario, ehAdmin } = useAuth()
  const queryClient = useQueryClient()

  const [idProduto, setIdProduto] = useState('')
  const [tipo, setTipo] = useState('entrada')
  const [quantidade, setQuantidade] = useState(1)
  const [observacao, setObservacao] = useState('')
  const [feedback, setFeedback] = useState({ tipo: '', mensagem: '' })

  const produtosQuery = useQuery({
    queryKey: ['produtos'],
    queryFn: listarProdutos,
  })

  const movimentacoesQuery = useQuery({
    queryKey: ['movimentacoes'],
    queryFn: listarMovimentacoes,
  })

  const registrarMutation = useMutation({
    mutationFn: registrarMovimentacao,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movimentacoes'] })
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
      setFeedback({
        tipo: 'sucesso',
        mensagem: 'Movimentação registrada e saldo do produto atualizado!',
      })
      setQuantidade(1)
      setObservacao('')
    },
    onError: (err) => {
      setFeedback({
        tipo: 'erro',
        mensagem: err.message || 'Erro ao registrar movimentação.',
      })
    },
  })

  const excluirMutation = useMutation({
    mutationFn: excluirMovimentacao,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movimentacoes'] })
      setFeedback({
        tipo: 'sucesso',
        mensagem: 'Registro de movimentação removido.',
      })
    },
    onError: (err) => {
      setFeedback({
        tipo: 'erro',
        mensagem: err.message || 'Não foi possível excluir a movimentação.',
      })
    },
  })

  function handleSubmit(e) {
    e.preventDefault()
    if (!idProduto) {
      setFeedback({ tipo: 'erro', mensagem: 'Selecione um produto.' })
      return
    }

    registrarMutation.mutate({
      id_produto: Number(idProduto),
      user_id: usuario.id,
      tipo,
      quantidade: Number(quantidade),
      observacao: observacao.trim(),
    })
  }

  if (movimentacoesQuery.isLoading || produtosQuery.isLoading) {
    return <EstadoCarregamento mensagem="Carregando movimentações..." />
  }

  if (movimentacoesQuery.isError) {
    return (
      <AlertaFeedback
        tipo="erro"
        mensagem={`Erro ao carregar movimentações: ${movimentacoesQuery.error.message}`}
      />
    )
  }

  const produtosAtivos = (produtosQuery.data || []).filter((p) => p.ativo)
  const movimentacoes = movimentacoesQuery.data || []

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Movimentações de Estoque
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Registre entradas e saídas de produtos. O saldo em estoque é atualizado
          automaticamente no banco de dados.
        </p>
      </div>

      <AlertaFeedback
        tipo={feedback.tipo}
        mensagem={feedback.mensagem}
        aoFechar={() => setFeedback({ tipo: '', mensagem: '' })}
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800 bg-slate-900 p-5"
      >
        <h2 className="text-lg font-bold text-white">
          Registrar nova movimentação
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Produto
            </label>
            <select
              required
              value={idProduto}
              onChange={(e) => setIdProduto(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="">Selecione um produto...</option>
              {produtosAtivos.map((p) => (
                <option key={p.id_produto} value={p.id_produto}>
                  {p.nome} (Saldo atual: {p.quantidade})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Tipo
            </label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="entrada">Entrada (+)</option>
              <option value="saida">Saída (-)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Quantidade
            </label>
            <input
              type="number"
              min="1"
              required
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Observação (opcional)
            </label>
            <input
              type="text"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Ex.: Reposição NF 4821 ou Requisição setor administrativo"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={registrarMutation.isPending}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
        >
          {tipo === 'entrada' ? (
            <ArrowUpCircle className="h-4 w-4" />
          ) : (
            <ArrowDownCircle className="h-4 w-4" />
          )}
          {registrarMutation.isPending
            ? 'Registrando...'
            : 'Confirmar movimentação'}
        </button>
      </form>

      {movimentacoes.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
          Nenhuma movimentação registrada até o momento.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Produto</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Qtd</th>
                <th className="px-4 py-3">Observação</th>
                {ehAdmin && <th className="px-4 py-3 text-right">Ações</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {movimentacoes.map((mov) => (
                <tr
                  key={mov.id_movimentacao_estoque}
                  className="hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {new Date(mov.data_movimentacao).toLocaleString('pt-BR')}
                  </td>
                  <td className="px-4 py-3 font-medium text-white">
                    {mov.produtos?.nome || `Produto #${mov.id_produto}`}
                  </td>
                  <td className="px-4 py-3">
                    <BadgeStatus
                      variante={mov.tipo}
                      texto={mov.tipo === 'entrada' ? 'Entrada' : 'Saída'}
                    />
                  </td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {mov.tipo === 'entrada' ? '+' : '-'}
                    {mov.quantidade}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {mov.observacao || '—'}
                  </td>
                  {ehAdmin && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              'Deseja remover este registro de movimentação?'
                            )
                          ) {
                            excluirMutation.mutate(mov.id_movimentacao_estoque)
                          }
                        }}
                        className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-red-400 hover:text-red-300"
                        title="Excluir movimentação"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Movimentacoes
