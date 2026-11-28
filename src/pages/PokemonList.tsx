import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  fetchPokemonBatchRange,
  fetchPokemonIndex,
  fetchPokemonSummaryById,
} from '../api/pokeApi';
import PokemonCard, { type CardVisualMode } from '../components/PokemonCard';
import TypeIcon from '../components/TypeIcon';
import {
  INITIAL_POKEMON_LIST_LIMIT,
  POKEMON_GENERATIONS,
} from '../config';
import { useFavorites } from '../hooks/useFavorites';
import { useJapaneseNameIndex } from '../hooks/useJapaneseNameIndex';
import { pokemonTypesMap, type PokemonTypeKey } from '../pokemonTypesMap';
import { apiQueryKeys } from '../queryKeys';
import { normalizeSearchQuery } from '../utils/text';

const PokemonList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const [searchText, setSearchText] = useState('');
  const [selectedType, setSelectedType] = useState<PokemonTypeKey | 'all'>('all');
  const [selectedGenId, setSelectedGenId] = useState<number>(0);
  const [visualMode, setVisualMode] = useState<CardVisualMode>('artwork');

  const onlyFavorites = searchParams.get('filter') === 'favorites';

  const { favoriteIds, toggleFavorite, isFavorite } = useFavorites();
  const { jaNameMap, isSyncingNames } = useJapaneseNameIndex();

  const activeGen = useMemo(
    () => POKEMON_GENERATIONS.find((g) => g.id === selectedGenId) ?? POKEMON_GENERATIONS[0],
    [selectedGenId]
  );

  // Full index (ID + English name) for instant global search
  const { data: fullIndex = [] } = useQuery({
    queryKey: apiQueryKeys.pokemon.index,
    queryFn: fetchPokemonIndex,
    staleTime: 60 * 60 * 1000,
  });

  // Paginated feed for browsing
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: apiQueryKeys.pokemon.infiniteList(activeGen.startId, activeGen.endId),
    queryFn: ({ pageParam }) =>
      fetchPokemonBatchRange(
        activeGen.startId,
        activeGen.endId,
        pageParam,
        INITIAL_POKEMON_LIST_LIMIT
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset,
    staleTime: 30 * 60 * 1000,
  });

  const loadedPokemon = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data]
  );

  const normalizedQuery = useMemo(() => normalizeSearchQuery(searchText), [searchText]);
  const isSearchActive = normalizedQuery.length > 0;

  // Find matching IDs across the entire 1025 Pokedex when searching or viewing favorites
  const targetGlobalIds = useMemo(() => {
    if (onlyFavorites) {
      return [...favoriteIds].sort((a, b) => a - b);
    }

    if (!isSearchActive) return null;

    const matched: number[] = [];
    for (const entry of fullIndex) {
      if (entry.id < activeGen.startId || entry.id > activeGen.endId) continue;
      const jaName = normalizeSearchQuery(jaNameMap[entry.id] ?? '');
      const enName = entry.name.toLowerCase();
      const idStr = String(entry.id);
      const paddedId = idStr.padStart(4, '0');

      if (
        jaName.includes(normalizedQuery) ||
        enName.includes(normalizedQuery) ||
        idStr === normalizedQuery ||
        paddedId.includes(normalizedQuery)
      ) {
        matched.push(entry.id);
      }
      if (matched.length >= 48) break;
    }
    return matched;
  }, [onlyFavorites, favoriteIds, isSearchActive, fullIndex, activeGen, jaNameMap, normalizedQuery]);

  // Fetch full card summaries for global search / favorites results that aren't in loadedPokemon yet
  const { data: resolvedGlobalPokemon = [], isLoading: isSearchingGlobal } = useQuery({
    queryKey: ['pokemon', 'resolvedSubset', targetGlobalIds],
    queryFn: async () => {
      if (!targetGlobalIds || targetGlobalIds.length === 0) return [];
      const loadedMap = new Map(loadedPokemon.map((p) => [p.id, p]));
      const results = await Promise.all(
        targetGlobalIds.map((id) => loadedMap.get(id) ?? fetchPokemonSummaryById(id))
      );
      return results;
    },
    enabled: targetGlobalIds !== null,
    staleTime: 30 * 60 * 1000,
  });

  const baseDisplayList = targetGlobalIds !== null ? resolvedGlobalPokemon : loadedPokemon;

  const filteredPokemon = useMemo(() => {
    if (selectedType === 'all') return baseDisplayList;
    return baseDisplayList.filter((p) => p.types.includes(selectedType));
  }, [baseDisplayList, selectedType]);

  // Infinite scroll trigger when browsing normally
  useEffect(() => {
    if (targetGlobalIds !== null || !hasNextPage) return;
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [targetGlobalIds, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const toggleFavoritesFilter = () => {
    if (onlyFavorites) {
      searchParams.delete('filter');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ filter: 'favorites' });
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Hero Command Deck */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-slate-900/90 via-[#0b1124]/95 to-[#070a17] p-5 sm:p-8 mb-8 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold mb-3">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>DATABASE ONLINE // 1,025 SPECIES</span>
              {isSyncingNames && (
                <span className="text-[10px] text-cyan-200/70 ml-1">(日本語辞書同期中...)</span>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              全地方ポケモン統合データベース
            </h1>
            <p className="text-sm text-slate-400 mt-1.5">
              日本語名・英語名・図鑑No.検索、18タイプ解析、色違いホログラム切替に対応
            </p>
          </div>

          {/* Visual Mode & Caught Filter Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-950/90 p-1 border border-slate-800">
              {(
                [
                  { key: 'artwork', label: '通常イラスト' },
                  { key: 'shiny', label: '✨ 色違い' },
                  { key: 'pixel', label: 'ドット絵' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.key}
                  type="button"
                  onClick={() => setVisualMode(mode.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    visualMode === mode.key
                      ? 'bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(56,189,248,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleFavoritesFilter}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                onlyFavorites
                  ? 'bg-amber-400/20 border-amber-400 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-amber-400/50'
              }`}
            >
              ★ ゲット済みのみ ({favoriteIds.length})
            </button>
          </div>
        </div>

        {/* Search Input Bar */}
        <div className="relative z-10 mt-6">
          <div className="relative flex items-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              className="w-5 h-5 text-cyan-400 absolute left-4 pointer-events-none"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m20 20-3.5-3.5" />
            </svg>

            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="ポケモン名（例: ピカチュウ / ぴかちゅう / pikachu）または図鑑No.（例: 25）で検索..."
              className="w-full pl-12 pr-24 py-3.5 rounded-2xl bg-slate-950/90 border border-slate-700/80 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 text-sm sm:text-base text-white placeholder-slate-500 outline-none transition-all"
            />

            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText('')}
                className="absolute right-3 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
              >
                クリア
              </button>
            )}
          </div>
        </div>

        {/* Generation Selector Tabs */}
        <div className="relative z-10 mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          {POKEMON_GENERATIONS.map((gen) => {
            const active = gen.id === selectedGenId;
            return (
              <button
                key={gen.id}
                type="button"
                onClick={() => setSelectedGenId(gen.id)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.25)]'
                    : 'bg-slate-950/60 border-slate-800/90 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span style={{ fontFamily: 'var(--font-mono)' }} className="mr-1.5 opacity-75">
                  {gen.label}
                </span>
                <span>{gen.region}</span>
              </button>
            );
          })}
        </div>

        {/* 18-Type Filter Pills */}
        <div className="relative z-10 mt-4 pt-4 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              selectedType === 'all'
                ? 'bg-white text-slate-950 border-white shadow-[0_0_14px_rgba(255,255,255,0.4)]'
                : 'bg-slate-900/80 border-slate-700/80 text-slate-300 hover:border-slate-500'
            }`}
          >
            全タイプ
          </button>

          {pokemonTypesMap.map((t) => {
            const isSelected = selectedType === t.type;
            return (
              <button
                key={t.type}
                type="button"
                onClick={() => setSelectedType(isSelected ? 'all' : t.type)}
                style={{
                  backgroundColor: isSelected ? t.color : 'rgba(15, 23, 42, 0.85)',
                  borderColor: isSelected ? t.color : 'rgba(51, 65, 85, 0.8)',
                  color: isSelected ? t.textColor : '#cbd5e1',
                  boxShadow: isSelected ? `0 0 16px ${t.glow}` : 'none',
                }}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer hover:scale-105"
              >
                <TypeIcon type={t.type} className="w-3.5 h-3.5" />
                <span>{t.jaType}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Error State */}
      {isError && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-8 text-center my-8">
          <p className="text-rose-200 font-bold text-lg">
            図鑑データの通信に失敗しました
          </p>
          <p className="text-rose-300/70 text-sm mt-1">
            ネットワーク接続を確認して再スキャンを実行してください。
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            再スキャンする
          </button>
        </div>
      )}

      {/* Initial Loading Skeleton Grid */}
      {(isLoading || isSearchingGlobal) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="cyber-shimmer h-60 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between"
            >
              <div className="flex justify-between">
                <div className="w-14 h-5 rounded bg-slate-800" />
                <div className="w-7 h-7 rounded-full bg-slate-800" />
              </div>
              <div className="w-24 h-24 rounded-full bg-slate-800/80 mx-auto" />
              <div className="space-y-2">
                <div className="w-20 h-4 rounded bg-slate-800 mx-auto" />
                <div className="w-16 h-5 rounded-full bg-slate-800 mx-auto" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty Search / Filter Result */}
      {!isLoading && !isSearchingGlobal && !isError && filteredPokemon.length === 0 && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-12 text-center my-6">
          <p
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-cyan-400 text-sm font-bold tracking-widest uppercase"
          >
            NO MATCHING DATA
          </p>
          <h2 className="text-xl font-bold text-white mt-2">
            条件に一致するポケモンが見つかりませんでした
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            検索キーワードやタイプ・地方フィルターを変更してみてください。
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchText('');
              setSelectedType('all');
              setSelectedGenId(0);
              if (onlyFavorites) {
                searchParams.delete('filter');
                setSearchParams(searchParams);
              }
            }}
            className="mt-5 px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-sm hover:bg-cyan-300 transition-colors cursor-pointer"
          >
            すべてのフィルターをリセット
          </button>
        </div>
      )}

      {/* Pokemon Cards Grid */}
      {!isLoading && !isSearchingGlobal && filteredPokemon.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredPokemon.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              visualMode={visualMode}
              isFavorite={isFavorite(pokemon.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}

      {/* Infinite Scroll Sentinel */}
      {targetGlobalIds === null && (
        <div ref={loadMoreRef} className="mt-10 py-6 flex flex-col items-center justify-center">
          {isFetchingNextPage ? (
            <div className="flex items-center gap-3 text-cyan-300 text-sm font-bold">
              <span className="w-5 h-5 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
              <span>データをスキャン中...</span>
            </div>
          ) : hasNextPage ? (
            <button
              type="button"
              onClick={() => void fetchNextPage()}
              className="px-6 py-3 rounded-xl bg-slate-900 border border-cyan-400/40 text-cyan-200 font-bold text-sm hover:bg-cyan-400/10 hover:border-cyan-300 transition-all cursor-pointer"
            >
              さらに読み込む
            </button>
          ) : (
            !isLoading && (
              <p
                style={{ fontFamily: 'var(--font-mono)' }}
                className="text-xs text-slate-500 tracking-widest uppercase"
              >
                — END OF SECTOR ({activeGen.region}) —
              </p>
            )
          )}
        </div>
      )}
    </main>
  );
};

export default PokemonList;
