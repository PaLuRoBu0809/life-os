import { Aviso } from '@/shared/ui';

/** En Hoy, después de "Ahora no". */
export function TarjetaOrganiza({ alAbrir }: { readonly alAbrir: () => void }) {
  return (
    <Aviso
      titulo="Organiza tu día"
      descripcion="Revisa el plan y elige tu foco."
      accion={{ texto: 'Abrir', alTocar: alAbrir }}
    />
  );
}
