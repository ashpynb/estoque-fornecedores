import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  atualizarFornecedor,
  criarFornecedor,
  excluirFornecedor,
  listarFornecedores,
} from '../api/fornecedores'
import EstadoCarregamento from '../components/EstadoCarregamento'
import AlertaFeedback from '../components/AlertaFeedback'
import BadgeStatus from '../components/BadgeStatus'

const FORM_INICIAL = {
  nome: '',
  documento: '',
  telefone: '',
  email: '',
  ativo: true,
}

function Fornecedores() {
  const queryClient = useQueryClient()

  const [mostrarForm, setMostrarForm] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [form, setForm] = useState(FORM_INICIAL)
  const [feedback, setFeedback] = useState({ tipo: '', mensagem: '' })

  const fornecedoresQuery = useQuery({
    queryKey: ['fornecedores'],
    queryFn: listarFornecedores,
  })

  const salvarMutation = useMutation({
    mutationFn: (payload) =>
      editandoId
        ? atualizarFornecedor({ id_fornecedor: editandoId, ...payload })
        : criarFornecedor(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fornecedores'] })
      setFeedback({
        tipo: 'sucesso',
        mensagem: editandoId
          ? 'Fornecedor atualizado com sucesso!'
          : 'Fornecedor cadastrado com sucesso!',
      })
      fecharForm()
    },
    onError: (err) => {
      setFeedback({
        tipo: 'erro',
        mensagem: err.message || 'Erro ao salvar fornecedor.',
      })
    },
  })

  const excluirMutation = useMutation({
    mutationFn: excluirFornecedor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fornecedores'] })
      setFeedback({
        tipo: 'sucesso',
        mensagem: 'Fornecedor excluído com sucesso.',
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

  function abrirEdicao(fornecedor) {
    setEditandoId(fornecedor.id_fornecedor)
    setForm({
      nome: fornecedor.nome,
      documento: fornecedor.documento,
      telefone: fornecedor.telefone,
      email: fornecedor.email,
      ativo: fornecedor.ativo,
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
      documento: form.documento.trim(),
      telefone: form.telefone.trim(),
      email: form.email.trim(),
      ativo: form.ativo,
    })
  }

  if (fornecedoresQuery.isLoading) {
    return <EstadoCarregamento mensagem="Carregando fornecedores..." />
  }

  if (fornecedoresQuery.isError) {
    return (
      <AlertaFeedback
        tipo="erro"
        mensagem={`Erro ao carregar fornecedores: ${fornecedoresQuery.error.message}`}
      />
    )
  }

  const fornecedores = fornecedoresQuery.data || []

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Fornecedores</h1>
          <p className="mt-1 text-sm text-slate-400">
            Área exclusiva de administradores para gerenciar fornecedores.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
        >
          <Plus className="h-4 w-4" />
          Novo fornecedor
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
            {editandoId ? 'Editar fornecedor' : 'Cadastrar fornecedor'}
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Nome / Razão Social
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
                CNPJ / CPF
              </label>
              <input
                type="text"
                required
                value={form.documento}
                onChange={(e) =>
                  setForm({ ...form, documento: e.target.value })
                }
                placeholder="00.000.000/0001-00"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Telefone
              </label>
              <input
                type="text"
                required
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                placeholder="(31) 3333-4444"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                E-mail
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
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
            Fornecedor ativo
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

      <div className="grid gap-4 md:grid-cols-2">
        {fornecedores.map((f) => (
          <article
            key={f.id_fornecedor}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-bold text-white">{f.nome}</h2>
                <BadgeStatus
                  variante={f.ativo ? 'ativo' : 'inativo'}
                  texto={f.ativo ? 'Ativo' : 'Inativo'}
                />
              </div>

              <div className="mt-3 space-y-1 text-sm text-slate-400">
                <p>Documento: {f.documento}</p>
                <p>Telefone: {f.telefone}</p>
                <p>E-mail: {f.email}</p>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => abrirEdicao(f)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Deseja excluir "${f.nome}"?`)) {
                    excluirMutation.mutate(f.id_fornecedor)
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

export default Fornecedores
