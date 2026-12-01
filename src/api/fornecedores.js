import { supabase } from '../lib/supabase'

export async function listarFornecedores() {
  const { data, error } = await supabase
    .from('fornecedores')
    .select('*')
    .order('nome', { ascending: true })

  if (error) throw error
  return data
}

export async function criarFornecedor(payload) {
  const { data, error } = await supabase
    .from('fornecedores')
    .insert(payload)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function atualizarFornecedor({ id_fornecedor, ...payload }) {
  const { data, error } = await supabase
    .from('fornecedores')
    .update(payload)
    .eq('id_fornecedor', id_fornecedor)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function excluirFornecedor(id_fornecedor) {
  const { error } = await supabase
    .from('fornecedores')
    .delete()
    .eq('id_fornecedor', id_fornecedor)

  if (error) throw error
}
