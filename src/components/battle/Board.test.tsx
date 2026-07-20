import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Board } from './Board';
import { MOCK_BREEDS } from '../../data/mockBreeds';
import type { SideBoard } from '../../engine/power';

const persian = MOCK_BREEDS.find((c) => c.id === 'cat-persian')!;
const bengal = MOCK_BREEDS.find((c) => c.id === 'cat-bengal')!;

const board: SideBoard = {
  indoor: [{ card: persian, row: 'indoor', shielded: false, reduction: 0, boost: 0 }],
  outdoor: [{ card: bengal, row: 'outdoor', shielded: false, reduction: 0, boost: 0 }],
};

describe('Board', () => {
  it('renders one card per row', () => {
    render(<Board board={board} label="Player" />);
    expect(screen.getByText('Persia')).toBeInTheDocument();
    expect(screen.getByText('Bengal')).toBeInTheDocument();
  });

  it('shows the total power across both rows', () => {
    render(<Board board={board} label="Player" />);
    expect(screen.getByText('Total: 15')).toBeInTheDocument();
  });
});
