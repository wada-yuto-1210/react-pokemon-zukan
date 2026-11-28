import type { PokemonTypeKey } from '../pokemonTypesMap';

export interface NamedResource {
  name: string;
  url: string;
}

export interface PokemonSummary {
  id: number;
  number: string;
  name: string;
  japaneseName: string;
  types: PokemonTypeKey[];
  artworkUrl: string;
  shinyArtworkUrl: string;
  spriteUrl: string;
  shinySpriteUrl: string;
}

export interface PokemonStatItem {
  key: string;
  label: string;
  shortLabel: string;
  value: number;
}

export interface EvolutionStageNode {
  id: number;
  name: string;
  japaneseName: string;
  imageUrl: string;
  conditionLabel: string | null;
  evolvesTo: EvolutionStageNode[];
}

export interface PokemonFullDetail {
  id: number;
  number: string;
  name: string;
  japaneseName: string;
  genus: string;
  heightMeters: number;
  weightKg: number;
  artworkUrl: string;
  shinyArtworkUrl: string;
  spriteUrl: string;
  shinySpriteUrl: string;
  cryUrl: string | null;
  types: PokemonTypeKey[];
  abilities: {
    name: string;
    isHidden: boolean;
  }[];
  description: string;
  baseStats: PokemonStatItem[];
  totalStats: number;
  evolutionChain: EvolutionStageNode | null;
}

export interface PokemonIndexEntry {
  id: number;
  name: string;
  url: string;
}
