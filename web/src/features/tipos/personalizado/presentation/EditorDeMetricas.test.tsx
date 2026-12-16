import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { esquemaMetricas, type Metrica } from '../domain/metrica.ts';
import { EditorDeMetricas } from './EditorDeMetricas.tsx';

const registro: { ultimas: readonly Metrica[] } = { ultimas: [] };

function Envoltura() {
  const [metricas, setMetricas] = useState<readonly Metrica[]>([]);
  const alCambiar = (nuevas: readonly Metrica[]) => {
    registro.ultimas = nuevas;
    setMetricas(nuevas);
  };
  return <EditorDeMetricas metricas={metricas} alCambiar={alCambiar} />;
}

describe('EditorDeMetricas (HU-15)', () => {
  it('agrega métricas; la primera es la principal y se puede cambiar', async () => {
    const usuario = userEvent.setup();
    render(<Envoltura />);
    await usuario.click(screen.getByRole('button', { name: 'Agregar métrica' }));
    await usuario.type(screen.getByLabelText('Nombre'), 'Vasos de agua');
    await usuario.type(screen.getByLabelText('Unidad'), 'vasos');
    await usuario.type(screen.getByLabelText(/Meta/), '8');
    expect(esquemaMetricas.safeParse(registro.ultimas).success).toBe(true);
    expect(registro.ultimas[0]).toMatchObject({ nombre: 'Vasos de agua', unidad: 'vasos', meta: 8, principal: true });

    await usuario.click(screen.getByRole('button', { name: 'Agregar métrica' }));
    const nombres = screen.getAllByLabelText('Nombre');
    await usuario.type(nombres[1] as HTMLElement, 'Peso');
    await usuario.selectOptions(screen.getAllByLabelText('Dirección')[1] as HTMLElement, 'RANGO');
    expect(esquemaMetricas.safeParse(registro.ultimas).error?.issues[0]?.message).toBe('Escribe el mínimo y el máximo del rango');
    await usuario.type(screen.getByLabelText('Mínimo'), '70');
    await usuario.type(screen.getByLabelText('Máximo'), '72');
    await usuario.click(screen.getByRole('button', { name: 'Marcar Peso como principal' }));
    expect(registro.ultimas.map((metrica) => metrica.principal)).toEqual([false, true]);
    expect(registro.ultimas[1]?.rango).toEqual([70, 72]);

    await usuario.click(screen.getByRole('button', { name: 'Quitar Peso' }));
    expect(registro.ultimas).toHaveLength(1);
    expect(registro.ultimas[0]?.principal).toBe(true);
  });
});
