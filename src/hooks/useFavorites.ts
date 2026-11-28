import { useCallback, useEffect, useState } from 'react';

const FAVORITES_STORAGE_KEY = 'cyber_dex_favorites_v1';

const readFavorites = (): number[] => {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is number => typeof item === 'number');
  } catch {
    return [];
  }
};

export const useFavorites = () => {
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => readFavorites());

  useEffect(() => {
    const handleStorage = () => {
      setFavoriteIds(readFavorites());
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('cyber-dex-favorites-updated', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('cyber-dex-favorites-updated', handleStorage);
    };
  }, []);

  const toggleFavorite = useCallback((id: number) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event('cyber-dex-favorites-updated'));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (id: number) => favoriteIds.includes(id),
    [favoriteIds]
  );

  return {
    favoriteIds,
    toggleFavorite,
    isFavorite,
  };
};
