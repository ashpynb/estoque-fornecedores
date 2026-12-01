import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, supabaseConfigurado } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [carregando, setCarregando] = useState(true)

  async function carregarPerfil(userId) {
    if (!supabase || !userId) {
      setPerfil(null)
      return
    }

    const { data, error } = await supabase
      .from('perfis')
      .select('id_perfil, user_id, nome, perfil, created_at')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) {
      console.error('Erro ao carregar perfil:', error)
      setPerfil(null)
      return
    }

    setPerfil(data)
  }

  useEffect(() => {
    if (!supabaseConfigurado || !supabase) {
      setCarregando(false)
      return
    }

    let ativo = true

    async function inicializar() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!ativo) return

      const userAtual = session?.user ?? null
      setUsuario(userAtual)
      if (userAtual) {
        await carregarPerfil(userAtual.id)
      }
      setCarregando(false)
    }

    inicializar()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const userAtual = session?.user ?? null
      setUsuario(userAtual)
      if (userAtual) {
        await carregarPerfil(userAtual.id)
      } else {
        setPerfil(null)
      }
      setCarregando(false)
    })

    return () => {
      ativo = false
      subscription.unsubscribe()
    }
  }, [])

  async function entrar({ email, password }) {
    if (!supabase) throw new Error('Supabase não configurado.')
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    if (data.user) {
      await carregarPerfil(data.user.id)
    }
    return data
  }

  async function cadastrar({ nome, email, password }) {
    if (!supabase) throw new Error('Supabase não configurado.')
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nome },
      },
    })
    if (error) throw error
    return data
  }

  async function sair() {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUsuario(null)
    setPerfil(null)
  }

  const valor = {
    usuario,
    perfil,
    carregando,
    ehAdmin: perfil?.perfil === 'admin',
    entrar,
    cadastrar,
    sair,
    recarregarPerfil: () => carregarPerfil(usuario?.id),
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }
  return contexto
}
