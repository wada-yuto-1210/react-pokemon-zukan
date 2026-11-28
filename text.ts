export const formatPokedexNumber = (id: number): string => {
  return String(id).padStart(4, '0');
};

export const hiraganaToKatakana = (input: string): string => {
  return input.replace(/[\u3041-\u3096]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) + 0x60)
  );
};

export const normalizeSearchQuery = (query: string): string => {
  return hiraganaToKatakana(query.trim().toLowerCase());
};

export const cleanFlavorText = (raw: string): string => {
  return raw
    .replace(/[\f\n\r]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
};

export const getOfficialArtworkUrl = (id: number): string => {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
};

export const getShinyArtworkUrl = (id: number): string => {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;
};

export const getPixelSpriteUrl = (id: number): string => {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
};

export const getShinyPixelSpriteUrl = (id: number): string => {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png`;
};