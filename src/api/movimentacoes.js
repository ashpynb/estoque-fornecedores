import { supabase } from '../lib/supabase'

export async function listarMovimentacoes() {
  const { data, error } = await supabase
    .from('movimentacoes_estoques')
    .select(`
      *,
      produtos ( id_produto, nome )
    `)
    .order('data_movimentacao', { ascending: false })

  if (error) throw error
  return data
}

export async function registrarMovimentacao(payload) {
  const { data, error } = await supabase
    .from('movimentacoes_estoques')
    .insert(payload)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function excluirMovimentacao(id_movimentacao_estoque) {
  const { error } = await supabase
    .from('movimentacoes_estoques')
    .delete()
    .eq('id_movimentacao_estoque', id_movimentacao_estoque)

  if (error) throw error
}
