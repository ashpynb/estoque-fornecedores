import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import {
  atualizarProduto,
  criarProduto,
  excluirProduto,
  listarProdutos,
} from '../api/produtos'
import { listarFornecedores } from '../api/fornecedores'
import { listarCategorias } from '../api/categorias'
import { useAuth } from '../contexts/AuthContext'
import EstadoCarregamento from '../components/EstadoCarregamento'
import AlertaFeedback from '../components/AlertaFeedback'
import BadgeStatus from '../components/BadgeStatus'

const FORM_INICIAL = {
  nome: '',
  id_fornecedor: '',
  id_categoria_produto: '',
  quantidade: 0,
  estoque_minimo: 5,
  preco: '',
  ativo: true,
}

function Produtos() {
  const { ehAdmin } = useAuth()
  const queryClient = useQueryClient()

  const [busca, setBusca] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [form, setForm] = useState(FORM_INICIAL)
  const [feedback, setFeedback] = useState({ tipo: '', mensagem: '' })

  const produtosQuery = useQuery({
    queryKey: ['produtos'],
    queryFn: listarProdutos,
  })

  const fornecedoresQuery = useQuery({
    queryKey: ['fornecedores'],
    queryFn: listarFornecedores,
  })

  const categoriasQuery = useQuery({
    queryKey: ['categorias'],
    queryFn: listarCategorias,
  })

  const salvarMutation = useMutation({
    mutationFn: (payload) =>
      editandoId
        ? atualizarProduto({ id_produto: editandoId, ...payload })
        : criarProduto(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
      setFeedback({
        tipo: 'sucesso',
        mensagem: editandoId
          ? 'Produto atualizado com sucesso!'
          : 'Produto cadastrado com sucesso!',
      })
      fecharForm()
    },
    onError: (err) => {
      setFeedback({
        tipo: 'erro',
        mensagem: err.message || 'Erro ao salvar produto.',
      })
    },
  })

  const excluirMutation = useMutation({
    mutationFn: excluirProduto,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
      setFeedback({ tipo: 'sucesso', mensagem: 'Produto excluído com sucesso.' })
    },
    onError: (err) => {
      setFeedback({
        tipo: 'erro',
        mensagem:
          err.message ||
          'Não foi possível excluir. Verifique se há movimentações vinculadas.',
      })
    },
  })

  function abrirNovo() {
    setEditandoId(null)
    setForm(FORM_INICIAL)
    setMostrarForm(true)
  }

  function abrirEdicao(produto) {
    setEditandoId(produto.id_produto)
    setForm({
      nome: produto.nome,
      id_fornecedor: String(produto.id_fornecedor),
      id_categoria_produto: String(produto.id_categoria_produto),
      quantidade: produto.quantidade,
      estoque_minimo: produto.estoque_minimo,
      preco: String(produto.preco),
      ativo: produto.ativo,
    })
    setMostrarForm(true)
  }

  function fecharForm() {
    setMostrarForm(false)
    setEditandoId(null)
    setForm(FORM_INICIAL)
  }

  function handleSubmit(e) {
    e.preventDefault()
    salvarMutation.mutate({
      nome: form.nome.trim(),
      id_fornecedor: Number(form.id_fornecedor),
      id_categoria_produto: Number(form.id_categoria_produto),
      quantidade: Number(form.quantidade),
      estoque_minimo: Number(form.estoque_minimo),
      preco: Number(form.preco),
      ativo: form.ativo,
    })
  }

  if (produtosQuery.isLoading) {
    return <EstadoCarregamento mensagem="Carregando produtos..." />
  }

  if (produtosQuery.isError) {
    return (
      <AlertaFeedback
        tipo="erro"
        mensagem={`Erro ao carregar produtos: ${produtosQuery.error.message}`}
      />
    )
  }

  const produtos = produtosQuery.data || []
  const fornecedores = fornecedoresQuery.data || []
  const categorias = categoriasQuery.data || []

  const filtrados = produtos.filter((p) => {
    const bateBusca = p.nome.toLowerCase().includes(busca.toLowerCase())
    const bateCategoria =
      !categoriaFiltro || String(p.id_categoria_produto) === categoriaFiltro
    return bateBusca && bateCategoria
  })

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Produtos</h1>
          <p className="mt-1 text-sm text-slate-400">
            {ehAdmin
              ? 'Gerencie o catálogo de produtos, preços e níveis mínimos de estoque.'
              : 'Consulte o saldo atual dos produtos em estoque.'}
          </p>
        </div>

        {ehAdmin && (
          <button
            type="button"
            onClick={abrirNovo}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            <Plus className="h-4 w-4" />
            Novo produto
          </button>
        )}
      </div>

      <AlertaFeedback
        tipo={feedback.tipo}
        mensagem={feedback.mensagem}
        aoFechar={() => setFeedback({ tipo: '', mensagem: '' })}
      />

      {ehAdmin && mostrarForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-800 bg-slate-900 p-5"
        >
          <h2 className="text-lg font-bold text-white">
            {editandoId ? 'Editar produto' : 'Cadastrar produto'}
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Nome do produto
              </label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Fornecedor
              </label>
              <select
                required
                value={form.id_fornecedor}
                onChange={(e) =>
                  setForm({ ...form, id_fornecedor: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="">Selecione...</option>
                {fornecedores.map((f) => (
                  <option key={f.id_fornecedor} value={f.id_fornecedor}>
                    {f.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Categoria
              </label>
              <select
                required
                value={form.id_categoria_produto}
                onChange={(e) =>
                  setForm({ ...form, id_categoria_produto: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="">Selecione...</option>
                {categorias.map((c) => (
                  <option
                    key={c.id_categoria_produto}
                    value={c.id_categoria_produto}
                  >
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Quantidade atual
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.quantidade}
                onChange={(e) =>
                  setForm({ ...form, quantidade: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Estoque mínimo
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.estoque_minimo}
                onChange={(e) =>
                  setForm({ ...form, estoque_minimo: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Preço unitário (R$)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.preco}
                onChange={(e) => setForm({ ...form, preco: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <label className="mt-4 inline-flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
              className="rounded border-slate-600 bg-slate-950"
            />
            Produto ativo
          </label>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={salvarMutation.isPending}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              {salvarMutation.isPending ? 'Salvando...' : 'Salvar'}
            </button>
            <button
              type="button"
              onClick={fecharForm}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar produto pelo nome..."
            className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <select
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none sm:w-56"
        >
          <option value="">Todas as categorias</option>
          {categorias.map((c) => (
            <option key={c.id_categoria_produto} value={c.id_categoria_produto}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>

      {filtrados.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
          Nenhum produto encontrado com os filtros atuais.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Produto</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Fornecedor</th>
                <th className="px-4 py-3">Estoque</th>
                <th className="px-4 py-3">Preço</th>
                <th className="px-4 py-3">Situação</th>
                {ehAdmin && <th className="px-4 py-3 text-right">Ações</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtrados.map((produto) => {
                const baixo = produto.quantidade <= produto.estoque_minimo
                return (
                  <tr key={produto.id_produto} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-white">
                      {produto.nome}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {produto.categorias_produtos?.nome || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {produto.fornecedores?.nome || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-white">
                        {produto.quantidade}
                      </span>{' '}
                      <span className="text-xs text-slate-400">
                        (mín. {produto.estoque_minimo})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-200">
                      {Number(produto.preco).toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <BadgeStatus
                          variante={baixo ? 'baixo' : 'normal'}
                          texto={baixo ? 'Estoque baixo' : 'Normal'}
                        />
                        {!produto.ativo && (
                          <BadgeStatus variante="inativo" texto="Inativo" />
                        )}
                      </div>
                    </td>
                    {ehAdmin && (
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => abrirEdicao(produto)}
                            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
                            title="Editar produto"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Deseja excluir o produto "${produto.nome}"?`
                                )
                              ) {
                                excluirMutation.mutate(produto.id_produto)
                              }
                            }}
                            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-red-400 hover:text-red-300"
                            title="Excluir produto"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Produtos
