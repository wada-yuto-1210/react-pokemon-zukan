// src/api/pokemon.ts

import { API_BASE_URL } from '../config';

export interface PokemonListResult {
  count: number;
  next: string | null;
  previous: string | null;
  results: {
    name: string;
    url: string;
  }[];
}

export const fetchPokemonList = async (
  offset: number = 0,
  limit: number = 20
): Promise<PokemonListResult> => {
  const response = await fetch(
    `${API_BASE_URL}/pokemon?offset=${offset}&limit=${limit}`
  );

  if (!response.ok) {
    throw new Error('ポケモン一覧の取得に失敗しました');
  }

  const data = await response.json();
  return data;
};
// ポケモンの一覧を取得する関数
export const fetchPokemonIndex = async (): Promise<PokemonListResult['results']> => {
  const firstPage = await fetchPokemonList(0, 1);

  if (!firstPage.next) return firstPage.results;

  const allPokemon = await fetchPokemonList(0, firstPage.count);

  return allPokemon.results;
};
export const fetchPokemonJapaneseName = async (
  id: number
): Promise<string> => {
  const response = await fetch(
    `${API_BASE_URL}/pokemon-species/${id}`
  );

  if (!response.ok) {
    throw new Error('日本語名の取得に失敗しました');
  }

  const data = await response.json();

  const japaneseName = data.names.find(
    (name: { language: { name: string } }) =>
      name.language.name === 'ja'
  );

  return japaneseName?.name ?? '名前なし';
};