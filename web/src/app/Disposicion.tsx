import { ChartNoAxesColumn, CircleUser, House, LayoutGrid, Menu, NotebookPen } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/shared/ui/cn.ts';
import { CAMINOS } from './caminos.ts';

// Navegación inferior (ADR 0009): máximo 5 pestañas en móvil; los módulos viven en "Más".
const PESTANAS = [
  { camino: CAMINOS.HOY, nombre: 'Hoy', Icono: House },
  { camino: CAMINOS.PROGRESO, nombre: 'Progreso', Icono: ChartNoAxesColumn },
  { camino: CAMINOS.NOTAS, nombre: 'Notas', Icono: NotebookPen },
  { camino: CAMINOS.AREAS, nombre: 'Áreas', Icono: LayoutGrid },
  { camino: CAMINOS.MAS, nombre: 'Más', Icono: Menu },
] as const;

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
          {PESTANAS.map(({ camino, nombre, Icono }) => (
            <li key={camino}>
              <NavLink
                to={camino}
                end={camino === CAMINOS.HOY}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 px-3 py-2 text-[13px]',
                    isActive ? 'font-semibold text-verde dark:text-bien' : 'text-tinta-suave',
                  )
                }
              >
                <Icono aria-hidden="true" className="size-5" />
                {nombre}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
