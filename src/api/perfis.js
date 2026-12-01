import { supabase } from '../lib/supabase'

export async function listarPerfis() {
  const { data, error } = await supabase
    .from('perfis')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

export async function atualizarPerfil({ id_perfil, perfil }) {
  const { data, error } = await supabase
    .from('perfis')
    .update({ perfil })
    .eq('id_perfil', id_perfil)
    .select()
    .single()

  if (error) throw error
  return data
}
