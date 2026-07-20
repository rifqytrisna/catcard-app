import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App', () => {
  it('renders SquadSelect on load', () => {
    render(<App />);
    expect(screen.getByText(/Choose your squad/)).toBeInTheDocument();
  });

  it('renders the battle board after confirming a squad', async () => {
    render(<App />);
    await userEvent.click(screen.getByText('Persia'));
    await userEvent.click(screen.getByText('Siamese'));
    await userEvent.click(screen.getByText('Maine Coon'));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm Squad' }));
    expect(screen.getByText('Kutu Nakal')).toBeInTheDocument();
  });
});
