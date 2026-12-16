import { BookOpen, CalendarCheck, ChevronRight, Goal, CircleUser, Dumbbell, FolderKanban, Network, RotateCcw, Smile, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CAMINOS } from './caminos.ts';

interface Modulo {
  readonly camino: string;
  readonly nombre: string;
  readonly detalle: string;
  readonly Icono: LucideIcon;
}

// Módulos fuera de la navegación inferior, en el orden de prioridad de ADR 0015.
const MODULOS: readonly Modulo[] = [
  { camino: CAMINOS.RUTINAS, nombre: 'Rutinas de gimnasio', detalle: 'Ejercicios y orden de cada rutina', Icono: Dumbbell },
  { camino: CAMINOS.PROYECTOS, nombre: 'Proyectos', detalle: 'Siguiente paso, OKR y Scorecard', Icono: FolderKanban },
  { camino: CAMINOS.HABILIDADES, nombre: 'Habilidades', detalle: 'Tu mapa, retención y % dentro del roadmap', Icono: Network },
  { camino: CAMINOS.METAS, nombre: 'Metas', detalle: 'De lo diario a lo semestral, con avance automático', Icono: Goal },
  { camino: CAMINOS.REVISION, nombre: 'Revisión semanal', detalle: 'Qué funcionó, qué no y 3 prioridades', Icono: CalendarCheck },
  { camino: CAMINOS.REPASOS, nombre: 'Repasos', detalle: 'Las preguntas que tocan hoy', Icono: RotateCcw },
  { camino: CAMINOS.BIBLIOTECA, nombre: 'Biblioteca', detalle: 'Tus libros, avance e ideas clave', Icono: BookOpen },
  { camino: CAMINOS.MINDSET, nombre: 'Mindset', detalle: 'Ánimo, energía y lecciones de la semana', Icono: Smile },
  { camino: CAMINOS.CUENTA, nombre: 'Cuenta', detalle: 'Tu nombre, instalar la app y cerrar sesión', Icono: CircleUser },
];

export function PantallaMas() {
  return (
    <section aria-labelledby="titulo-mas" className="space-y-4">
      <h1 id="titulo-mas" className="font-titulo text-[28px] font-bold text-tinta">
        Más
      </h1>
      <ul className="space-y-2">
        {MODULOS.map(({ camino, nombre, detalle, Icono }) => (
          <li key={camino}>
            <Link to={camino} className="flex min-h-14 items-center gap-3 rounded-2xl border border-borde bg-superficie p-4">
              <Icono aria-hidden="true" className="size-5 text-verde dark:text-bien" />
              <span className="flex-1">
                <span className="block font-semibold text-tinta">{nombre}</span>
                <span className="block text-[14px] text-tinta-suave">{detalle}</span>
              </span>
              <ChevronRight aria-hidden="true" className="size-5 text-tinta-suave" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
