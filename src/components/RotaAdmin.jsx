import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import EstadoCarregamento from './EstadoCarregamento'

function RotaAdmin({ children }) {
  const { ehAdmin, carregando } = useAuth()

  if (carregando) {
    return <EstadoCarregamento mensagem="Verificando permissões..." />
  }

  if (!ehAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}

export default RotaAdmin
