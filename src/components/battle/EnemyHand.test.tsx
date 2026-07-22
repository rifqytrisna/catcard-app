import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EnemyHand } from './EnemyHand';

describe('EnemyHand', () => {
  it('renders one face-down placeholder per card in the enemy hand', () => {
    render(<EnemyHand count={4} />);
    expect(screen.getAllByText('🐈‍⬛')).toHaveLength(4);
  });

  it('renders nothing when the enemy hand is empty', () => {
    const { container } = render(<EnemyHand count={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('never renders any card name, value, or description text', () => {
    // EnemyHand only ever receives a count, never DeckCard data, so there is
    // no card-identifying text it could render even by mistake.
    render(<EnemyHand count={3} />);
    expect(screen.queryByText(/reduce|boost|shield|power/i)).not.toBeInTheDocument();
  });
});
