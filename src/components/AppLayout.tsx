import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { prefetchEssentiel } from '../lib/queries'
import { navigationPour } from '../navigation'
import type { Role } from '../types'
import { Backdrop } from './Backdrop'
import { HenMark } from './HenMark'

const ROLE_LABEL: Record<Role, string> = {
  administrateur: 'Administrateur',
  responsable: 'Responsable',
  technicien: 'Technicien',
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const queryClient = useQueryClient()

  useEffect(() => {
    prefetchEssentiel(queryClient)
  }, [queryClient])

  const liens = navigationPour(user?.role)

  const initiale = (user?.exploitation ?? user?.name ?? 'A').charAt(0).toUpperCase()

  return (
    <>
      <Backdrop subtle />

      <div className="flex min-h-screen">
        <aside className="chrome chrome-side sticky top-0 hidden h-screen w-56 shrink-0 flex-col px-3 py-4 md:flex">
          <Link to="/app" className="flex items-center gap-2.5 rounded-lg px-2 pb-4 pt-1">
            <HenMark className="h-7 w-7" />
            <span className="text-[15px] font-semibold tracking-tight">Aviculture</span>
          </Link>

          <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-[#1e2b28]/[0.05] p-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#2e7d5b] text-sm font-semibold text-white">
              {initiale}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px] font-semibold">
                {user?.exploitation ?? 'Mon exploitation'}
              </p>
              <p className="text-xs text-wool">{user ? ROLE_LABEL[user.role] : ''}</p>
            </div>
          </div>

          <nav aria-label="Navigation principale" className="flex flex-1 flex-col gap-0.5">
            {liens.map(({ to, label, icon: Icone, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-white/85 text-[#24654a] shadow-[0_0_0_1px_rgba(30,43,40,0.08)]'
                      : 'text-wool hover:bg-[#1e2b28]/[0.05]'
                  }`
                }
              >
                <Icone className="h-4 w-4" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-[rgba(30,43,40,0.08)] pt-3">
            <p className="truncate text-[13px] font-medium">{user?.name}</p>
            <p className="truncate text-xs text-wool">{user?.email}</p>
            <button
              onClick={logout}
              className="btn-quiet mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Se déconnecter
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10 md:pt-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      <nav
        aria-label="Navigation principale"
        className="chrome chrome-dock fixed inset-x-3 bottom-3 z-20 flex items-center gap-1 overflow-x-auto rounded-2xl p-1.5 md:hidden"
      >
        {liens.map(({ to, short, icon: Icone, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-w-[3.75rem] flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-medium ${
                isActive ? 'bg-white/85 text-[#24654a]' : 'text-wool'
              }`
            }
          >
            <Icone className="h-5 w-5" aria-hidden="true" />
            {short}
          </NavLink>
        ))}
        <button
          onClick={logout}
          className="text-wool flex min-w-[3.75rem] flex-1 flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />
          Quitter
        </button>
      </nav>
    </>
  )
}
