import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GuiaInstalacionIos } from './GuiaInstalacionIos.tsx';

const SAFARI_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const simularSafariIphone = () => vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(SAFARI_IPHONE);

describe('GuiaInstalacionIos (spec 001, criterio 6)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('muestra "Compartir → Agregar a inicio" en Safari de iPhone', () => {
    simularSafariIphone();
    render(<GuiaInstalacionIos />);
    expect(screen.getByRole('complementary', { name: 'Instala Life OS en tu iPhone' })).toBeInTheDocument();
    expect(screen.getByText('Compartir')).toBeInTheDocument();
    expect(screen.getByText('Agregar a inicio')).toBeInTheDocument();
  });

  it('se cierra y no vuelve a aparecer', async () => {
    simularSafariIphone();
    const { unmount } = render(<GuiaInstalacionIos />);
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar guía de instalación' }));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();

    unmount();
    render(<GuiaInstalacionIos />);
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });

  it('no aparece fuera de iOS', () => {
    render(<GuiaInstalacionIos />);
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});
