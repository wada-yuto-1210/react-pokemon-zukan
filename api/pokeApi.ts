import { API_BASE_URL, MAX_POKEDEX_NUMBER } from '../config';
import type { PokemonTypeKey } from '../pokemonTypesMap';
import type {
  EvolutionStageNode,
  NamedResource,
  PokemonFullDetail,
  PokemonIndexEntry,
  PokemonStatItem,
  PokemonSummary,
} from '../types/pokemon';
import {
  cleanFlavorText,
  formatPokedexNumber,
  getOfficialArtworkUrl,
  getPixelSpriteUrl,
  getShinyArtworkUrl,
  getShinyPixelSpriteUrl,
} from '../utils/text';

export class PokemonNotFoundError extends Error {
  constructor() {
    super('ポケモンが見つかりません');
    this.name = 'PokemonNotFoundError';
  }
}

interface RawNameEntry {
  name: string;
  language: { name: string };
}

interface RawGenusEntry {
  genus: string;
  language: { name: string };
}

interface RawFlavorEntry {
  flavor_text: string;
  language: { name: string };
}

interface RawPokemonResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { slot: number; type: NamedResource }[];
  abilities: { is_hidden: boolean; slot: number; ability: NamedResource }[];
  stats: { base_stat: number; stat: NamedResource }[];
  sprites: {
    front_default: string | null;
    front_shiny: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
        front_shiny: string | null;
      };
    };
  };
  cries?: {
    latest?: string | null;
    legacy?: string | null;
  };
  species: NamedResource;
}

interface RawSpeciesResponse {
  id: number;
  names: RawNameEntry[];
  genera: RawGenusEntry[];
  flavor_text_entries: RawFlavorEntry[];
  evolution_chain?: { url: string };
}

interface RawEvolutionDetail {
  min_level: number | null;
  trigger: { name: string };
  item: { name: string } | null;
  min_happiness: number | null;
  time_of_day: string;
}

interface RawEvolutionChainLink {
  species: NamedResource;
  evolution_details: RawEvolutionDetail[];
  evolves_to: RawEvolutionChainLink[];
}

const STAT_LABELS: Record<string, { label: string; shortLabel: string }> = {
  hp: { label: 'HP', shortLabel: 'HP' },
  attack: { label: 'こうげき', shortLabel: 'ATK' },
  defense: { label: 'ぼうぎょ', shortLabel: 'DEF' },
  'special-attack': { label: 'とくこう', shortLabel: 'SPA' },
  'special-defense': { label: 'とくぼう', shortLabel: 'SPD' },
  speed: { label: 'すばやさ', shortLabel: 'SPE' },
};

const extractIdFromUrl = (url: string): number => {
  const parts = url.split('/').filter(Boolean);
  return Number(parts[parts.length - 1]);
};

const findJapaneseName = (names: RawNameEntry[], fallback: string): string => {
  const ja =
    names.find((n) => n.language.name === 'ja') ??
    names.find((n) => n.language.name === 'ja-hrkt');
  return ja ? ja.name : fallback;
};

export const fetchPokemonIndex = async (): Promise<PokemonIndexEntry[]> => {
  const res = await fetch(`${API_BASE_URL}/pokemon?offset=0&limit=${MAX_POKEDEX_NUMBER}`);
  if (!res.ok) {
    throw new Error('図鑑インデックスの取得に失敗しました');
  }
  const data: { results: NamedResource[] } = await res.json();
  return data.results.map((item) => ({
    id: extractIdFromUrl(item.url),
    name: item.name,
    url: item.url,
  }));
};

export const fetchJapaneseSpeciesName = async (id: number, fallback: string): Promise<string> => {
  try {
    const res = await fetch(`${API_BASE_URL}/pokemon-species/${id}`);
    if (!res.ok) return fallback;
    const data: RawSpeciesResponse = await res.json();
    return findJapaneseName(data.names, fallback);
  } catch {
    return fallback;
  }
};

export const fetchPokemonSummaryById = async (id: number): Promise<PokemonSummary> => {
  const [pokemonRes, speciesRes] = await Promise.all([
    fetch(`${API_BASE_URL}/pokemon/${id}`),
    fetch(`${API_BASE_URL}/pokemon-species/${id}`),
  ]);

  if (!pokemonRes.ok) {
    throw new Error(`ポケモン #${id} の取得に失敗しました`);
  }

  const pokemonData: RawPokemonResponse = await pokemonRes.json();
  let japaneseName = pokemonData.name;

  if (speciesRes.ok) {
    const speciesData: RawSpeciesResponse = await speciesRes.json();
    japaneseName = findJapaneseName(speciesData.names, pokemonData.name);
  }

  const types = pokemonData.types
    .sort((a, b) => a.slot - b.slot)
    .map((t) => t.type.name as PokemonTypeKey);

  return {
    id: pokemonData.id,
    number: formatPokedexNumber(pokemonData.id),
    name: pokemonData.name,
    japaneseName,
    types,
    artworkUrl:
      pokemonData.sprites.other?.['official-artwork']?.front_default ??
      getOfficialArtworkUrl(pokemonData.id),
    shinyArtworkUrl:
      pokemonData.sprites.other?.['official-artwork']?.front_shiny ??
      getShinyArtworkUrl(pokemonData.id),
    spriteUrl: pokemonData.sprites.front_default ?? getPixelSpriteUrl(pokemonData.id),
    shinySpriteUrl: pokemonData.sprites.front_shiny ?? getShinyPixelSpriteUrl(pokemonData.id),
  };
};

export const fetchPokemonBatchRange = async (
  startId: number,
  endId: number,
  offset: number,
  limit: number
): Promise<{ items: PokemonSummary[]; nextOffset: number | undefined }> => {
  const batchStart = startId + offset;
  if (batchStart > endId) {
    return { items: [], nextOffset: undefined };
  }

  const batchEnd = Math.min(batchStart + limit - 1, endId);
  const ids: number[] = [];
  for (let id = batchStart; id <= batchEnd; id++) {
    ids.push(id);
  }

  const items = await Promise.all(ids.map((id) => fetchPokemonSummaryById(id)));
  const nextOffset = batchEnd < endId ? offset + limit : undefined;

  return { items, nextOffset };
};

const formatEvolutionCondition = (details: RawEvolutionDetail[]): string | null => {
  if (!details || details.length === 0) return null;
  const d = details[0];
  if (d.min_level) return `Lv.${d.min_level}`;
  if (d.item) return `アイテム進化`;
  if (d.trigger.name === 'trade') return `通信交換`;
  if (d.min_happiness) return `なつき進化`;
  if (d.time_of_day === 'day') return `昼に進化`;
  if (d.time_of_day === 'night') return `夜に進化`;
  return '特殊進化';
};

const parseEvolutionTree = async (
  link: RawEvolutionChainLink
): Promise<EvolutionStageNode> => {
  const id = extractIdFromUrl(link.species.url);
  const japaneseName = await fetchJapaneseSpeciesName(id, link.species.name);
  const children = await Promise.all(
    link.evolves_to.map((child) => parseEvolutionTree(child))
  );

  return {
    id,
    name: link.species.name,
    japaneseName,
    imageUrl: getOfficialArtworkUrl(id),
    conditionLabel: formatEvolutionCondition(link.evolution_details),
    evolvesTo: children,
  };
};

export const fetchPokemonFullDetail = async (id: number): Promise<PokemonFullDetail> => {
  const pokemonRes = await fetch(`${API_BASE_URL}/pokemon/${id}`);
  if (pokemonRes.status === 404) {
    throw new PokemonNotFoundError();
  }
  if (!pokemonRes.ok) {
    throw new Error('ポケモンの詳細情報の取得に失敗しました');
  }

  const data: RawPokemonResponse = await pokemonRes.json();

  const speciesRes = await fetch(data.species.url);
  if (!speciesRes.ok) {
    throw new Error('ポケモン種族情報の取得に失敗しました');
  }
  const speciesData: RawSpeciesResponse = await speciesRes.json();

  const japaneseName = findJapaneseName(speciesData.names, data.name);

  const genusEntry =
    speciesData.genera.find((g) => g.language.name === 'ja') ??
    speciesData.genera.find((g) => g.language.name === 'ja-hrkt');
  const genus = genusEntry?.genus ?? '不明ポケモン';

  const reversedFlavorEntries = [...speciesData.flavor_text_entries].reverse();
  const flavorEntry =
    reversedFlavorEntries.find((f) => f.language.name === 'ja') ??
    reversedFlavorEntries.find((f) => f.language.name === 'ja-hrkt');
  const description = flavorEntry
    ? cleanFlavorText(flavorEntry.flavor_text)
    : 'このポケモンの生態データは現在解析中です。';

  const abilities = await Promise.all(
    data.abilities
      .sort((a, b) => a.slot - b.slot)
      .map(async (item) => {
        try {
          const res = await fetch(item.ability.url);
          if (!res.ok) {
            return { name: item.ability.name, isHidden: item.is_hidden };
          }
          const abilityData: { names: RawNameEntry[] } = await res.json();
          return {
            name: findJapaneseName(abilityData.names, item.ability.name),
            isHidden: item.is_hidden,
          };
        } catch {
          return { name: item.ability.name, isHidden: item.is_hidden };
        }
      })
  );

  const baseStats: PokemonStatItem[] = data.stats.map((s) => {
    const meta = STAT_LABELS[s.stat.name] ?? {
      label: s.stat.name,
      shortLabel: s.stat.name.toUpperCase(),
    };
    return {
      key: s.stat.name,
      label: meta.label,
      shortLabel: meta.shortLabel,
      value: s.base_stat,
    };
  });

  const totalStats = baseStats.reduce((sum, s) => sum + s.value, 0);

  let evolutionChain: EvolutionStageNode | null = null;
  if (speciesData.evolution_chain?.url) {
    try {
      const evoRes = await fetch(speciesData.evolution_chain.url);
      if (evoRes.ok) {
        const evoJson: { chain: RawEvolutionChainLink } = await evoRes.json();
        evolutionChain = await parseEvolutionTree(evoJson.chain);
      }
    } catch {
      evolutionChain = null;
    }
  }

  return {
    id: data.id,
    number: formatPokedexNumber(speciesData.id || data.id),
    name: data.name,
    japaneseName,
    genus,
    heightMeters: Number((data.height / 10).toFixed(1)),
    weightKg: Number((data.weight / 10).toFixed(1)),
    artworkUrl:
      data.sprites.other?.['official-artwork']?.front_default ??
      data.sprites.front_default ??
      getOfficialArtworkUrl(data.id),
    shinyArtworkUrl:
      data.sprites.other?.['official-artwork']?.front_shiny ??
      data.sprites.front_shiny ??
      getShinyArtworkUrl(data.id),
    spriteUrl: data.sprites.front_default ?? getPixelSpriteUrl(data.id),
    shinySpriteUrl: data.sprites.front_shiny ?? getShinyPixelSpriteUrl(data.id),
    cryUrl: data.cries?.latest ?? data.cries?.legacy ?? null,
    types: data.types
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name as PokemonTypeKey),
    abilities,
    description,
    baseStats,
    totalStats,
    evolutionChain,
  };
};
