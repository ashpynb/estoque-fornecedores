import { supabase } from '../lib/supabase'

export async function listarCategorias() {
  const { data, error } = await supabase
    .from('categorias_produtos')
    .select('*')
    .order('nome', { ascending: true })

  if (error) throw error
  return data
}

export async function criarCategoria(payload) {
  const { data, error } = await supabase
    .from('categorias_produtos')
    .insert(payload)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function atualizarCategoria({ id_categoria_produto, ...payload }) {
  const { data, error } = await supabase
    .from('categorias_produtos')
    .update(payload)
    .eq('id_categoria_produto', id_categoria_produto)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function excluirCategoria(id_categoria_produto) {
  const { error } = await supabase
    .from('categorias_produtos')
    .delete()
    .eq('id_categoria_produto', id_categoria_produto)

  if (error) throw error
}
