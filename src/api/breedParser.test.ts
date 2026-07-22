import { describe, it, expect } from 'vitest';
import { parseBreedToCard, truncateDescription, type RawBreed } from './breedParser';

const raw: RawBreed = {
  id: 'beng',
  name: 'Bengal',
  energy_level: 5,
  intelligence: 4,
  grooming: 5,
  indoor: 0,
  reference_image_id: 'abc123',
};

describe('parseBreedToCard', () => {
  it('sums energy_level and intelligence into basePower', () => {
    expect(parseBreedToCard(raw).basePower).toBe(9);
  });

  it('maps grooming to speed', () => {
    expect(parseBreedToCard(raw).speed).toBe(5);
  });

  it('maps indoor=0 to the outdoor row and indoor=1 to the indoor row', () => {
    expect(parseBreedToCard(raw).row).toBe('outdoor');
    expect(parseBreedToCard({ ...raw, indoor: 1 }).row).toBe('indoor');
  });

  it('derives rarity from the computed basePower', () => {
    expect(parseBreedToCard(raw).rarity).toBe('legendary');
  });

  it('builds the image URL from reference_image_id', () => {
    expect(parseBreedToCard(raw).imageUrl).toBe('https://cdn2.thecatapi.com/images/abc123.jpg');
  });

  it('falls back to an empty image URL when reference_image_id is missing', () => {
    const withoutImage = { ...raw };
    delete (withoutImage as { reference_image_id?: string }).reference_image_id;
    expect(parseBreedToCard(withoutImage as RawBreed).imageUrl).toBe('');
  });

  it('prefixes the card id with cat- and preserves breedId', () => {
    const card = parseBreedToCard(raw);
    expect(card.id).toBe('cat-beng');
    expect(card.breedId).toBe('beng');
  });
});

describe('parseBreedToCard description truncation', () => {
  it('passes a short description through unchanged', () => {
    const card = parseBreedToCard({ ...raw, description: 'A calm cat.' });
    expect(card.description).toBe('A calm cat.');
  });

  it('truncates a long description at a word boundary and appends an ellipsis', () => {
    const long =
      'Bengals are a lot of fun to live with, but they are definitely not the cat for everyone.';
    const card = parseBreedToCard({ ...raw, description: long });
    expect(card.description).toBe(
      'Bengals are a lot of fun to live with, but they are definitely not the cat for…'
    );
  });

  it('defaults to an empty string when description is missing', () => {
    const withoutDescription = { ...raw };
    delete (withoutDescription as { description?: string }).description;
    expect(parseBreedToCard(withoutDescription as RawBreed).description).toBe('');
  });

  it('passes through a string of exactly 80 characters unchanged', () => {
    const exact80 = 'a'.repeat(80);
    expect(truncateDescription(exact80)).toBe(exact80);
  });

  it('truncates a string of exactly 81 characters', () => {
    const exact81 = 'a'.repeat(81);
    const result = truncateDescription(exact81);
    expect(result).toBe('a'.repeat(80) + '…');
  });
});
