import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import BadgeStatus from './BadgeStatus'

function Layout() {
  const { usuario, perfil, ehAdmin, sair } = useAuth()
  const navigate = useNavigate()
  const [menuAberto, setMenuAberto] = useState(false)

  const linksComuns = [
    { to: '/', label: 'Início', icone: LayoutDashboard, end: true },
    { to: '/produtos', label: 'Produtos', icone: Boxes },
    { to: '/movimentacoes', label: 'Movimentações', icone: ArrowLeftRight },
  ]

  const linksAdmin = [
    { to: '/fornecedores', label: 'Fornecedores', icone: Truck },
    { to: '/categorias', label: 'Categorias', icone: FolderTree },
    { to: '/perfis', label: 'Perfis', icone: ShieldCheck },
  ]

  const linksVisiveis = ehAdmin ? [...linksComuns, ...linksAdmin] : linksComuns

  async function handleSair() {
    await sair()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuAberto((prev) => !prev)}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 md:hidden"
              aria-label="Abrir menu"
            >
              {menuAberto ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>

            <Link to="/" className="flex items-center gap-2 font-bold text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-slate-950">
                <Boxes className="h-5 w-5" />
              </div>
              <span className="text-base sm:text-lg">EstoquePro</span>
            </Link>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {linksVisiveis.map(({ to, label, icone: Icone, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icone className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-white">
                {perfil?.nome || usuario?.email}
              </p>
              <div className="mt-0.5 flex justify-end">
                <BadgeStatus
                  variante={ehAdmin ? 'admin' : 'usuario'}
                  texto={ehAdmin ? 'Administrador' : 'Usuário'}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSair}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        {menuAberto && (
          <nav className="border-t border-slate-800 bg-slate-900 px-4 py-3 md:hidden">
            <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-sm font-medium text-white">
                {perfil?.nome || usuario?.email}
              </span>
              <BadgeStatus
                variante={ehAdmin ? 'admin' : 'usuario'}
                texto={ehAdmin ? 'Administrador' : 'Usuário'}
              />
            </div>

            <div className="flex flex-col gap-1">
              {linksVisiveis.map(({ to, label, icone: Icone, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMenuAberto(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`
                  }
                >
                  <Icone className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
