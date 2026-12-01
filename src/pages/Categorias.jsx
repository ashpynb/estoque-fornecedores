import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  atualizarCategoria,
  criarCategoria,
  excluirCategoria,
  listarCategorias,
} from '../api/categorias'
import EstadoCarregamento from '../components/EstadoCarregamento'
import AlertaFeedback from '../components/AlertaFeedback'
import BadgeStatus from '../components/BadgeStatus'

const FORM_INICIAL = {
  nome: '',
  descricao: '',
  ativo: true,
}

function Categorias() {
  const queryClient = useQueryClient()

  const [mostrarForm, setMostrarForm] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [form, setForm] = useState(FORM_INICIAL)
  const [feedback, setFeedback] = useState({ tipo: '', mensagem: '' })

  const categoriasQuery = useQuery({
    queryKey: ['categorias'],
    queryFn: listarCategorias,
  })

  const salvarMutation = useMutation({
    mutationFn: (payload) =>
      editandoId
        ? atualizarCategoria({ id_categoria_produto: editandoId, ...payload })
        : criarCategoria(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      setFeedback({
        tipo: 'sucesso',
        mensagem: editandoId
          ? 'Categoria atualizada com sucesso!'
          : 'Categoria criada com sucesso!',
      })
      fecharForm()
    },
    onError: (err) => {
      setFeedback({
        tipo: 'erro',
        mensagem: err.message || 'Erro ao salvar categoria.',
      })
    },
  })

  const excluirMutation = useMutation({
    mutationFn: excluirCategoria,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      setFeedback({
        tipo: 'sucesso',
        mensagem: 'Categoria excluída com sucesso.',
      })
    },
    onError: (err) => {
      setFeedback({
        tipo: 'erro',
        mensagem:
          err.message ||
          'Não foi possível excluir. Verifique se há produtos vinculados.',
      })
    },
  })

  function abrirNovo() {
    setEditandoId(null)
    setForm(FORM_INICIAL)
    setMostrarForm(true)
  }

  function abrirEdicao(cat) {
    setEditandoId(cat.id_categoria_produto)
    setForm({
      nome: cat.nome,
      descricao: cat.descricao || '',
      ativo: cat.ativo,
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
      descricao: form.descricao.trim(),
      ativo: form.ativo,
    })
  }

  if (categoriasQuery.isLoading) {
    return <EstadoCarregamento mensagem="Carregando categorias..." />
  }

  if (categoriasQuery.isError) {
    return (
      <AlertaFeedback
        tipo="erro"
        mensagem={`Erro ao carregar categorias: ${categoriasQuery.error.message}`}
      />
    )
  }

  const categorias = categoriasQuery.data || []

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Categorias de Produtos
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Organize o estoque agrupando produtos por categoria (acesso Admin).
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
        >
          <Plus className="h-4 w-4" />
          Nova categoria
        </button>
      </div>

      <AlertaFeedback
        tipo={feedback.tipo}
        mensagem={feedback.mensagem}
        aoFechar={() => setFeedback({ tipo: '', mensagem: '' })}
      />

      {mostrarForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-800 bg-slate-900 p-5"
        >
          <h2 className="text-lg font-bold text-white">
            {editandoId ? 'Editar categoria' : 'Cadastrar categoria'}
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Nome da categoria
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
                Descrição
              </label>
              <input
                type="text"
                value={form.descricao}
                onChange={(e) =>
                  setForm({ ...form, descricao: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <label className="mt-4 inline-flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
            />
            Categoria ativa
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

      <div className="grid gap-4 md:grid-cols-3">
        {categorias.map((c) => (
          <article
            key={c.id_categoria_produto}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-bold text-white">{c.nome}</h2>
                <BadgeStatus
                  variante={c.ativo ? 'ativo' : 'inativo'}
                  texto={c.ativo ? 'Ativa' : 'Inativa'}
                />
              </div>
              <p className="mt-2 text-sm text-slate-400">
                {c.descricao || 'Sem descrição.'}
              </p>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => abrirEdicao(c)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Deseja excluir "${c.nome}"?`)) {
                    excluirMutation.mutate(c.id_categoria_produto)
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-red-400 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Excluir
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Categorias
