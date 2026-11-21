// src/pages/PokemonList.tsx
import React, { useEffect, useRef } from 'react';
import {
  useInfiniteQuery,
  useQueries,
} from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  fetchPokemonList,
  fetchPokemonJapaneseName,
} from '../api/pokemon';
import { apiQueryKeys } from '../queryKeys';

const PokemonList: React.FC = () => {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: apiQueryKeys.pokemon.list,
    queryFn: ({ pageParam }) => fetchPokemonList(pageParam, 20),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.next) return undefined;
      return allPages.length * 20;
    },
  });

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const pokemonList =
    data?.pages.flatMap((page) => page.results) ?? [];

  const japaneseNameQueries = useQueries({
    queries: pokemonList.map((pokemon) => {
      const id = Number(
        pokemon.url.split('/').filter(Boolean).pop()
      );

      return {
        queryKey: ['pokemon', 'japaneseName', id],
        queryFn: () => fetchPokemonJapaneseName(id),
      };
    }),
  });

  if (isLoading) {
    return (
      <p className="text-center mt-10">
        読み込み中...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="text-center mt-10">
        ポケモン一覧を読み込めませんでした。
      </p>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {pokemonList.map((pokemon, index) => {
          const id = Number(
            pokemon.url.split('/').filter(Boolean).pop()
          );

          const japaneseName =
            japaneseNameQueries[index]?.data;

          return (
            <Link
              key={id}
              to={`/pokemon/${id}`}
              className="bg-white shadow rounded-lg p-4 text-center hover:shadow-lg"
            >
              <img
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
                alt={japaneseName ?? pokemon.name}
                className="w-28 h-28 mx-auto"
              />

              <p className="font-bold">
                {japaneseName ?? pokemon.name}
              </p>

              <p className="text-gray-500">
                No. {id}
              </p>
            </Link>
          );
        })}
      </div>

      {/* スクロール検知用の監視要素 */}
      <div ref={loadMoreRef} className="text-center mt-6 py-4">
        {isFetchingNextPage ? (
          <p className="text-gray-500">読み込み中...</p>
        ) : hasNextPage ? (
          <button
            type="button"
            onClick={() => void fetchNextPage()}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg"
          >
            もっと見る
          </button>
        ) : null}
      </div>
    </div>
  );
};

export default PokemonList;