import { supabase } from '../lib/supabase'

export async function listarProdutos() {
  const { data, error } = await supabase
    .from('produtos')
    .select(`
      *,
      fornecedores ( id_fornecedor, nome ),
      categorias_produtos ( id_categoria_produto, nome )
    `)
    .order('nome', { ascending: true })

  if (error) throw error
  return data
}

export async function criarProduto(payload) {
  const { data, error } = await supabase
    .from('produtos')
    .insert(payload)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function atualizarProduto({ id_produto, ...payload }) {
  const { data, error } = await supabase
    .from('produtos')
    .update(payload)
    .eq('id_produto', id_produto)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function excluirProduto(id_produto) {
  const { error } = await supabase
    .from('produtos')
    .delete()
    .eq('id_produto', id_produto)

  if (error) throw error
}
