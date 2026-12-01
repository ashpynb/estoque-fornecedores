import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RotaProtegida from './components/RotaProtegida'
import RotaAdmin from './components/RotaAdmin'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Produtos from './pages/Produtos'
import Movimentacoes from './pages/Movimentacoes'
import Fornecedores from './pages/Fornecedores'
import Categorias from './pages/Categorias'
import Perfis from './pages/Perfis'
import NaoEncontrada from './pages/NaoEncontrada'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <RotaProtegida>
            <Layout />
          </RotaProtegida>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/movimentacoes" element={<Movimentacoes />} />

        <Route
          path="/fornecedores"
          element={
            <RotaAdmin>
              <Fornecedores />
            </RotaAdmin>
          }
        />

        <Route
          path="/categorias"
          element={
            <RotaAdmin>
              <Categorias />
            </RotaAdmin>
          }
        />

        <Route
          path="/perfis"
          element={
            <RotaAdmin>
              <Perfis />
            </RotaAdmin>
          }
        />

        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}

export default App
