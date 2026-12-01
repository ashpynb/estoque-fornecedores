import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import EstadoCarregamento from './EstadoCarregamento'

function RotaProtegida({ children }) {
  const { usuario, carregando } = useAuth()

  if (carregando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
        <EstadoCarregamento mensagem="Verificando sessão..." />
      </div>
    )
  }

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default RotaProtegida
