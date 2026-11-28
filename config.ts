export const API_BASE_URL = 'https://pokeapi.co/api/v2';

export const INITIAL_POKEMON_LIST_LIMIT = 24;

export const MAX_POKEDEX_NUMBER = 1025;

export interface GenerationInfo {
  id: number;
  label: string;
  region: string;
  startId: number;
  endId: number;
}

export const POKEMON_GENERATIONS: GenerationInfo[] = [
  { id: 0, label: 'ALL', region: '全地方', startId: 1, endId: 1025 },
  { id: 1, label: 'GEN I', region: 'カントー', startId: 1, endId: 151 },
  { id: 2, label: 'GEN II', region: 'ジョウト', startId: 152, endId: 251 },
  { id: 3, label: 'GEN III', region: 'ホウエン', startId: 252, endId: 386 },
  { id: 4, label: 'GEN IV', region: 'シンオウ', startId: 387, endId: 493 },
  { id: 5, label: 'GEN V', region: 'イッシュ', startId: 494, endId: 649 },
  { id: 6, label: 'GEN VI', region: 'カロス', startId: 650, endId: 721 },
  { id: 7, label: 'GEN VII', region: 'アローラ', startId: 722, endId: 809 },
  { id: 8, label: 'GEN VIII', region: 'ガラル・ヒスイ', startId: 810, endId: 905 },
  { id: 9, label: 'GEN IX', region: 'パルデア', startId: 906, endId: 1025 },
];
