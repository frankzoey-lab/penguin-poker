import { Card, CREATURE_TYPES, CARDS_PER_TYPE } from './types';

export function createDeck(): Card[] {
  const cards: Card[] = [];
  let id = 0;
  for (const creature of CREATURE_TYPES) {
    for (let i = 0; i < CARDS_PER_TYPE; i++) {
      cards.push({ id, creature });
      id++;
    }
  }
  return cards;
}

export function shuffle<T>(array: T[]): T[] {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function deal(playerCount: number): Card[][] {
  const deck = shuffle(createDeck());
  const hands: Card[][] = Array.from({ length: playerCount }, () => []);
  deck.forEach((card, i) => {
    hands[i % playerCount].push(card);
  });
  return hands;
}
