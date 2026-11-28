import { useEffect, useState } from 'react';
import { API_BASE_URL, MAX_POKEDEX_NUMBER } from '../config';

const CACHE_KEY = 'cyber_dex_ja_names_v1';

type JapaneseNameDictionary = Record<number, string>;

const loadCachedDictionary = (): JapaneseNameDictionary => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {};
    return parsed as JapaneseNameDictionary;
  } catch {
    return {};
  }
};

const saveCachedDictionary = (dict: JapaneseNameDictionary) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(dict));
  } catch {
    // Ignore storage quota errors
  }
};

export const useJapaneseNameIndex = () => {
  const [dictionary, setDictionary] = useState<JapaneseNameDictionary>(() =>
    loadCachedDictionary()
  );
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const syncMissingNames = async () => {
      const current = loadCachedDictionary();
      const missingIds: number[] = [];
      for (let id = 1; id <= MAX_POKEDEX_NUMBER; id++) {
        if (!current[id]) {
          missingIds.push(id);
        }
      }

      if (missingIds.length === 0) return;

      setIsSyncing(true);
      const workingDict: JapaneseNameDictionary = { ...current };
      const CHUNK_SIZE = 25;

      for (let i = 0; i < missingIds.length; i += CHUNK_SIZE) {
        if (cancelled) break;
        const chunk = missingIds.slice(i, i + CHUNK_SIZE);

        await Promise.all(
          chunk.map(async (id) => {
            try {
              const res = await fetch(`${API_BASE_URL}/pokemon-species/${id}`);
              if (!res.ok) return;
              const data: { names: { name: string; language: { name: string } }[] } =
                await res.json();
              const jaEntry =
                data.names.find((n) => n.language.name === 'ja') ??
                data.names.find((n) => n.language.name === 'ja-hrkt');
              if (jaEntry) {
                workingDict[id] = jaEntry.name;
              }
            } catch {
              // Skip failed individual entry
            }
          })
        );

        if (!cancelled) {
          saveCachedDictionary(workingDict);
          setDictionary({ ...workingDict });
        }

        await new Promise((resolve) => setTimeout(resolve, 120));
      }

      if (!cancelled) {
        setIsSyncing(false);
      }
    };

    void syncMissingNames();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    jaNameMap: dictionary,
    isSyncingNames: isSyncing,
  };
};
