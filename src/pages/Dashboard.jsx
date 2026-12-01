import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  Truck,
} from 'lucide-react'
import { listarProdutos } from '../api/produtos'
import { listarFornecedores } from '../api/fornecedores'
import { listarMovimentacoes } from '../api/movimentacoes'
import { useAuth } from '../contexts/AuthContext'
import CardResumo from '../components/CardResumo'
import EstadoCarregamento from '../components/EstadoCarregamento'
import AlertaFeedback from '../components/AlertaFeedback'
import BadgeStatus from '../components/BadgeStatus'

function Dashboard() {
  const { perfil, ehAdmin } = useAuth()

  const produtosQuery = useQuery({
    queryKey: ['produtos'],
    queryFn: listarProdutos,
  })

  const fornecedoresQuery = useQuery({
    queryKey: ['fornecedores'],
    queryFn: listarFornecedores,
  })

  const movimentacoesQuery = useQuery({
    queryKey: ['movimentacoes'],
    queryFn: listarMovimentacoes,
  })

  const carregando =
    produtosQuery.isLoading ||
    fornecedoresQuery.isLoading ||
    movimentacoesQuery.isLoading

  const erro =
    produtosQuery.error || fornecedoresQuery.error || movimentacoesQuery.error

  if (carregando) {
    return <EstadoCarregamento mensagem="Carregando painel do estoque..." />
  }

  if (erro) {
    return (
      <AlertaFeedback
        tipo="erro"
        mensagem={`Não foi possível carregar os dados do painel: ${erro.message}`}
      />
    )
  }

  const produtos = produtosQuery.data || []
  const fornecedores = fornecedoresQuery.data || []
  const movimentacoes = movimentacoesQuery.data || []

  const produtosBaixoEstoque = produtos.filter(
    (p) => p.ativo && p.quantidade <= p.estoque_minimo
  )
  const fornecedoresAtivos = fornecedores.filter((f) => f.ativo).length
  const totalUnidades = produtos.reduce((acc, p) => acc + Number(p.quantidade || 0), 0)

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Olá, {perfil?.nome || 'bem-vindo'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {ehAdmin
              ? 'Você está como Administrador e tem acesso completo ao estoque, fornecedores, categorias e perfis.'
              : 'Você está como Usuário comum: pode consultar o estoque e registrar movimentações autorizadas.'}
          </p>
        </div>

        <Link
          to="/movimentacoes"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
        >
          <ArrowLeftRight className="h-4 w-4" />
          Nova movimentação
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CardResumo
          titulo="Produtos cadastrados"
          valor={produtos.length}
          subtitulo={`${totalUnidades} unidades no estoque`}
          icone={Boxes}
          destaque="cyan"
        />
        <CardResumo
          titulo="Estoque baixo"
          valor={produtosBaixoEstoque.length}
          subtitulo="Abaixo ou no mínimo"
          icone={AlertTriangle}
          destaque="red"
        />
        <CardResumo
          titulo="Fornecedores ativos"
          valor={fornecedoresAtivos}
          subtitulo={`${fornecedores.length} no total`}
          icone={Truck}
          destaque="emerald"
        />
        <CardResumo
          titulo="Movimentações"
          valor={movimentacoes.length}
          subtitulo="Entradas e saídas"
          icone={ArrowLeftRight}
          destaque="violet"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              Alertas de estoque baixo
            </h2>
            <Link to="/produtos" className="text-xs font-medium text-cyan-400 hover:underline">
              Ver produtos
            </Link>
          </div>

          {produtosBaixoEstoque.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">
              Nenhum produto abaixo do estoque mínimo no momento.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-800">
              {produtosBaixoEstoque.map((produto) => (
                <li
                  key={produto.id_produto}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium text-white">{produto.nome}</p>
                    <p className="text-xs text-slate-400">
                      Fornecedor: {produto.fornecedores?.nome || '—'} · Mínimo:{' '}
                      {produto.estoque_minimo}
                    </p>
                  </div>
                  <BadgeStatus
                    variante="baixo"
                    texto={`${produto.quantidade} un`}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              Últimas movimentações
            </h2>
            <Link
              to="/movimentacoes"
              className="text-xs font-medium text-cyan-400 hover:underline"
            >
              Ver todas
            </Link>
          </div>

          {movimentacoes.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">
              Nenhuma movimentação registrada ainda.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-800">
              {movimentacoes.slice(0, 5).map((mov) => (
                <li
                  key={mov.id_movimentacao_estoque}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium text-white">
                      {mov.produtos?.nome || `Produto #${mov.id_produto}`}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(mov.data_movimentacao).toLocaleString('pt-BR')}
                      {mov.observacao ? ` · ${mov.observacao}` : ''}
                    </p>
                  </div>
                  <BadgeStatus
                    variante={mov.tipo}
                    texto={`${mov.tipo === 'entrada' ? '+' : '-'}${mov.quantidade}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

export default Dashboard
