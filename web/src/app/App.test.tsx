import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';

describe('App', () => {
  it('sin sesión guardada abre la portada', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Life OS' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Navegación principal' })).not.toBeInTheDocument();
  });
});
