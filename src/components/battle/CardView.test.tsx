import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CardView } from './CardView';
import { MOCK_BREEDS } from '../../data/mockBreeds';

describe('CardView', () => {
  it('renders the card name', () => {
    render(<CardView card={MOCK_BREEDS[0]} />);
    expect(screen.getByText('Persia')).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<CardView card={MOCK_BREEDS[0]} onClick={onClick} />);
    await userEvent.click(screen.getByText('Persia'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn();
    render(<CardView card={MOCK_BREEDS[0]} onClick={onClick} disabled />);
    await userEvent.click(screen.getByText('Persia'));
    expect(onClick).not.toHaveBeenCalled();
  });
});
