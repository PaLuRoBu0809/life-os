import { CircleUser, House } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/shared/ui/cn.ts';
import { CAMINOS } from './caminos.ts';

// Navegación inferior (ADR 0009). En R0 solo existe Hoy; Áreas, Registrar, Progreso y Coach llegan en R1+.
export function Disposicion() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <header className="flex justify-end px-2 pt-[env(safe-area-inset-top)]">
        <Link
          to={CAMINOS.CUENTA}
          aria-label="Tu cuenta"
          className="flex size-11 items-center justify-center text-tinta-suave"
        >
          <CircleUser aria-hidden="true" className="size-6" />
        </Link>
      </header>
      <main className="flex-1 px-4 pb-24">
        <Outlet />
      </main>
      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 border-t border-borde bg-superficie pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto flex max-w-xl justify-around">
          <li>
            <NavLink
              to={CAMINOS.HOY}
              end
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 px-4 py-2 text-[13px]',
                  isActive ? 'font-semibold text-verde dark:text-bien' : 'text-tinta-suave',
                )
              }
            >
              <House aria-hidden="true" className="size-5" />
              Hoy
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}
