export type PokemonTypeKey =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export interface PokemonTypeStyle {
  type: PokemonTypeKey;
  jaType: string;
  color: string;
  glow: string;
  gradientFrom: string;
  gradientTo: string;
  textColor: string;
}

export const pokemonTypesMap: PokemonTypeStyle[] = [
  {
    type: 'normal',
    jaType: 'ノーマル',
    color: '#A8A878',
    glow: 'rgba(168, 168, 120, 0.45)',
    gradientFrom: '#A8A878',
    gradientTo: '#6D6D4E',
    textColor: '#0f172a',
  },
  {
    type: 'fire',
    jaType: 'ほのお',
    color: '#FF6B2B',
    glow: 'rgba(255, 107, 43, 0.55)',
    gradientFrom: '#FF7A3D',
    gradientTo: '#DC2626',
    textColor: '#ffffff',
  },
  {
    type: 'water',
    jaType: 'みず',
    color: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.55)',
    gradientFrom: '#38BDF8',
    gradientTo: '#2563EB',
    textColor: '#081226',
  },
  {
    type: 'electric',
    jaType: 'でんき',
    color: '#FACC15',
    glow: 'rgba(250, 204, 21, 0.55)',
    gradientFrom: '#FDE047',
    gradientTo: '#EAB308',
    textColor: '#0f172a',
  },
  {
    type: 'grass',
    jaType: 'くさ',
    color: '#4ADE80',
    glow: 'rgba(74, 222, 128, 0.5)',
    gradientFrom: '#4ADE80',
    gradientTo: '#16A34A',
    textColor: '#062112',
  },
  {
    type: 'ice',
    jaType: 'こおり',
    color: '#67E8F9',
    glow: 'rgba(103, 232, 249, 0.55)',
    gradientFrom: '#A5F3FC',
    gradientTo: '#06B6D4',
    textColor: '#082026',
  },
  {
    type: 'fighting',
    jaType: 'かくとう',
    color: '#EF4444',
    glow: 'rgba(239, 68, 68, 0.5)',
    gradientFrom: '#F87171',
    gradientTo: '#991B1B',
    textColor: '#ffffff',
  },
  {
    type: 'poison',
    jaType: 'どく',
    color: '#C084FC',
    glow: 'rgba(192, 132, 252, 0.5)',
    gradientFrom: '#C084FC',
    gradientTo: '#7E22CE',
    textColor: '#ffffff',
  },
  {
    type: 'ground',
    jaType: 'じめん',
    color: '#EAB308',
    glow: 'rgba(234, 179, 8, 0.45)',
    gradientFrom: '#FCD34D',
    gradientTo: '#A16207',
    textColor: '#0f172a',
  },
  {
    type: 'flying',
    jaType: 'ひこう',
    color: '#93C5FD',
    glow: 'rgba(147, 197, 253, 0.5)',
    gradientFrom: '#BAE6FD',
    gradientTo: '#6366F1',
    textColor: '#0f172a',
  },
  {
    type: 'psychic',
    jaType: 'エスパー',
    color: '#F472B6',
    glow: 'rgba(244, 114, 182, 0.55)',
    gradientFrom: '#F472B6',
    gradientTo: '#DB2777',
    textColor: '#ffffff',
  },
  {
    type: 'bug',
    jaType: 'むし',
    color: '#A3E635',
    glow: 'rgba(163, 230, 53, 0.45)',
    gradientFrom: '#BEF264',
    gradientTo: '#65A30D',
    textColor: '#0f172a',
  },
  {
    type: 'rock',
    jaType: 'いわ',
    color: '#D6B87A',
    glow: 'rgba(214, 184, 122, 0.45)',
    gradientFrom: '#E7D3A3',
    gradientTo: '#856A38',
    textColor: '#0f172a',
  },
  {
    type: 'ghost',
    jaType: 'ゴースト',
    color: '#818CF8',
    glow: 'rgba(129, 140, 248, 0.55)',
    gradientFrom: '#A5B4FC',
    gradientTo: '#4338CA',
    textColor: '#ffffff',
  },
  {
    type: 'dragon',
    jaType: 'ドラゴン',
    color: '#8B5CF6',
    glow: 'rgba(139, 92, 246, 0.6)',
    gradientFrom: '#A78BFA',
    gradientTo: '#4C1D95',
    textColor: '#ffffff',
  },
  {
    type: 'dark',
    jaType: 'あく',
    color: '#94A3B8',
    glow: 'rgba(148, 163, 184, 0.45)',
    gradientFrom: '#64748B',
    gradientTo: '#1E293B',
    textColor: '#ffffff',
  },
  {
    type: 'steel',
    jaType: 'はがね',
    color: '#CBD5E1',
    glow: 'rgba(203, 213, 225, 0.5)',
    gradientFrom: '#E2E8F0',
    gradientTo: '#64748B',
    textColor: '#0f172a',
  },
  {
    type: 'fairy',
    jaType: 'フェアリー',
    color: '#F9A8D4',
    glow: 'rgba(249, 168, 212, 0.55)',
    gradientFrom: '#FBCFE8',
    gradientTo: '#EC4899',
    textColor: '#0f172a',
  },
];

export const getTypeStyle = (typeOrJa: string): PokemonTypeStyle => {
  return (
    pokemonTypesMap.find(
      (item) => item.type === typeOrJa.toLowerCase() || item.jaType === typeOrJa
    ) ?? pokemonTypesMap[0]
  );
};
