import {
  SolitaireCard,
  SolitaireMode,
  SolitaireModeId,
  SolitaireOptions,
  SolitaireRank,
  SolitaireSuit,
  SolitaireVariantId,
  SpiderSuitCount,
} from '@app/types/solitaire';

export const SOLITAIRE_SUITS: SolitaireSuit[] = [
  'espadas',
  'copas',
  'paus',
  'ouros',
];

export const SUIT_SYMBOLS: Record<SolitaireSuit, string> = {
  espadas: '♠',
  copas: '♥',
  paus: '♣',
  ouros: '♦',
};

const RANK_LABELS: Record<number, string> = {
  1: 'A',
  11: 'J',
  12: 'Q',
  13: 'K',
};

const RANK_NAMES: Record<number, string> = {
  1: 'Ás',
  11: 'Valete',
  12: 'Dama',
  13: 'Rei',
};

export const KING = 13;
export const ACE = 1;

export function rankLabel(rank: SolitaireRank): string {
  return RANK_LABELS[rank] ?? String(rank);
}

export function cardName(card: SolitaireCard): string {
  return `${RANK_NAMES[card.rank] ?? card.rank} de ${card.suit}`;
}

export function isRed(suit: SolitaireSuit): boolean {
  return suit === 'copas' || suit === 'ouros';
}

export function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

/** Ace to king of each suit given, face down. `copy` tells apart cards of a second deck. */
function createSuitRuns(suits: SolitaireSuit[], copy: number): SolitaireCard[] {
  return suits.flatMap((suit) =>
    Array.from({ length: KING }, (_, index) => ({
      id: `${suit}-${index + 1}-${copy}`,
      rank: index + 1,
      suit,
      faceUp: false,
    })),
  );
}

/** One full deck of 52 cards. */
export function createDeck(): SolitaireCard[] {
  return createSuitRuns(SOLITAIRE_SUITS, 0);
}

const SPIDER_SUITS: Record<SpiderSuitCount, SolitaireSuit[]> = {
  1: ['espadas'],
  2: ['espadas', 'copas'],
  4: SOLITAIRE_SUITS,
};

/** 104 cards: 8 ace-to-king runs spread over 1, 2 or 4 suits. */
export function createSpiderDeck(suitCount: SpiderSuitCount): SolitaireCard[] {
  const suits = SPIDER_SUITS[suitCount];
  const copies = 8 / suits.length;

  return Array.from({ length: copies }, (_, copy) =>
    createSuitRuns(suits, copy),
  ).flat();
}

export const SOLITAIRE_MODES: Record<SolitaireModeId, SolitaireMode> = {
  klondike: {
    id: 'klondike',
    name: 'Clássica',
    tagline:
      'Sete colunas, um monte e quatro fundações. Leve as 52 cartas do Ás ao Rei, naipe por naipe.',
    rules: [
      'O objetivo é levar as 52 cartas para as 4 fundações, uma por naipe, do Ás ao Rei.',
      'Nas colunas as cartas descem de valor alternando a cor: vermelha sobre preta e preta sobre vermelha.',
      'Dá para mover de uma vez uma sequência inteira de cartas abertas. Coluna vazia só recebe Rei (ou uma sequência que comece no Rei).',
      'Clique no monte para virar 1 ou 3 cartas no descarte; só a de cima do descarte pode ser jogada. Quando o monte acaba, clique nele de novo para recolocar o descarte.',
      'Pontos: +10 por carta na fundação, +5 do descarte para uma coluna, +5 por carta desvirada, −15 ao tirar uma carta da fundação e −20 cada vez que o monte é reciclado virando 1 carta.',
    ],
  },
  spider: {
    id: 'spider',
    name: 'Spider',
    tagline:
      'Dez colunas e dois baralhos. Monte oito sequências do Rei ao Ás do mesmo naipe para limpar a mesa.',
    rules: [
      'São 104 cartas (dois baralhos) em 10 colunas. O objetivo é montar 8 sequências do Rei ao Ás do mesmo naipe.',
      'Qualquer carta pode ir sobre outra de valor logo acima, de qualquer naipe. Mas só dá para mover juntas as cartas em sequência do mesmo naipe.',
      'Qualquer carta ou sequência pode ocupar uma coluna vazia.',
      'Clique no monte para distribuir uma carta em cada coluna. Não dá para distribuir enquanto houver coluna vazia.',
      'Uma sequência completa do Rei ao Ás do mesmo naipe sai da mesa sozinha.',
      'Começa com 500 pontos; cada movimento custa 1 ponto e cada sequência completa vale 100.',
    ],
  },
};

export const SOLITAIRE_MODE_LIST = Object.values(SOLITAIRE_MODES);

export function variantId(options: SolitaireOptions): SolitaireVariantId {
  return options.modeId === 'klondike'
    ? `klondike-${options.draw}`
    : `spider-${options.suits}`;
}

export const VARIANT_NAMES: Record<SolitaireVariantId, string> = {
  'klondike-1': 'Clássica, 1 carta',
  'klondike-3': 'Clássica, 3 cartas',
  'spider-1': 'Spider, 1 naipe',
  'spider-2': 'Spider, 2 naipes',
  'spider-4': 'Spider, 4 naipes',
};

export const VARIANT_LIST = Object.keys(VARIANT_NAMES) as SolitaireVariantId[];

export function optionsLabel(options: SolitaireOptions): string {
  if (options.modeId === 'klondike') {
    return options.draw === 1 ? 'virando 1 carta' : 'virando 3 cartas';
  }
  return options.suits === 1 ? '1 naipe' : `${options.suits} naipes`;
}
