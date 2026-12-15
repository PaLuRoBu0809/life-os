import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Une clases de Tailwind resolviendo conflictos (convención de shadcn/ui). */
export const cn = (...clases: ClassValue[]): string => twMerge(clsx(clases));
