import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FormularioBienestar } from './FormularioBienestar.tsx';

describe('FormularioBienestar (HU-70)', () => {
  it('sin ánimo avisa el error; con ánimo los demás campos son opcionales', async () => {
    const usuario = userEvent.setup();
    const alCambiar = vi.fn();
    render(<FormularioBienestar userId="u" habitoId="h" config={{}} fecha="2026-12-16" datos={null} alCambiar={alCambiar} />);
    expect(alCambiar).toHaveBeenLastCalledWith({}, 'Elige cómo está tu ánimo, de 1 a 5');
    await usuario.click(screen.getByRole('button', { name: 'Ánimo: 4 de 5' }));
    expect(alCambiar).toHaveBeenLastCalledWith({ animo: 4 }, null);
    await usuario.click(screen.getByRole('button', { name: 'Energía: 2 de 5' }));
    await usuario.type(screen.getByLabelText('Horas de sueño (opcional)'), '6.5');
    expect(alCambiar).toHaveBeenLastCalledWith({ animo: 4, energia: 2, horasDeSueno: 6.5 }, null);
  });
});
