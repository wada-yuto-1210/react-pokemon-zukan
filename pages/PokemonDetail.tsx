import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  fetchPokemonFullDetail,
  PokemonNotFoundError,
} from '../api/pokeApi';
import EvolutionChain from '../components/EvolutionChain';
import PokemonTypeLabel from '../components/PokemonTypeLabel';
import StatsRadarChart from '../components/StatsRadarChart';
import { MAX_POKEDEX_NUMBER } from '../config';
import { useFavorites } from '../hooks/useFavorites';
import { getTypeStyle } from '../pokemonTypesMap';
import { apiQueryKeys } from '../queryKeys';
import { calculateDefenseMatchups } from '../utils/typeEffectiveness';

const getStatRank = (total: number): { rank: string; color: string } => {
  if (total >= 600) return { rank: 'S+', color: '#facc15' };
  if (total >= 520) return { rank: 'S', color: '#38bdf8' };
  if (total >= 450) return { rank: 'A', color: '#4ade80' };
  if (total >= 360) return { rank: 'B', color: '#a78bfa' };
  return { rank: 'C', color: '#94a3b8' };
};

const getBarColor = (value: number): string => {
  if (value >= 130) return 'from-amber-400 to-rose-500';
  if (value >= 100) return 'from-emerald-400 to-cyan-400';
  if (value >= 70) return 'from-sky-400 to-indigo-500';
  return 'from-slate-400 to-slate-500';
};

const PokemonDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pokemonId = Number(id);

  const isValidId =
    /^[1-9]\d*$/.test(id ?? '') &&
    Number.isSafeInteger(pokemonId) &&
    pokemonId >= 1 &&
    pokemonId <= MAX_POKEDEX_NUMBER;

  const [isShiny, setIsShiny] = useState(false);
  const [isPlayingCry, setIsPlayingCry] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { isFavorite, toggleFavorite } = useFavorites();

  // Reset shiny & audio state when switching Pokemon
  useEffect(() => {
    setIsShiny(false);
    setIsPlayingCry(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [pokemonId]);

  // Keyboard navigation (Left / Right arrow keys)
  useEffect(() => {
    if (!isValidId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowLeft' && pokemonId > 1) {
        void navigate(`/pokemon/${pokemonId - 1}`);
      } else if (e.key === 'ArrowRight' && pokemonId < MAX_POKEDEX_NUMBER) {
        void navigate(`/pokemon/${pokemonId + 1}`);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isValidId, pokemonId, navigate]);

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: apiQueryKeys.pokemon.detail(pokemonId),
    queryFn: () => fetchPokemonFullDetail(pokemonId),
    enabled: isValidId,
    staleTime: 60 * 60 * 1000,
    retry: (failureCount, queryError) =>
      !(queryError instanceof PokemonNotFoundError) && failureCount < 2,
  });

  const matchups = useMemo(() => {
    if (!data) return null;
    return calculateDefenseMatchups(data.types);
  }, [data]);

  const handlePlayCry = () => {
    if (!data?.cryUrl) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    const audio = new Audio(data.cryUrl);
    audio.volume = 0.45;
    audioRef.current = audio;
    setIsPlayingCry(true);
    audio.onended = () => setIsPlayingCry(false);
    audio.onerror = () => setIsPlayingCry(false);
    void audio.play().catch(() => setIsPlayingCry(false));
  };

  if (!isValidId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-rose-400 font-bold text-lg">
          指定された図鑑番号が無効です（1〜{MAX_POKEDEX_NUMBER}）
        </p>
        <Link
          to="/"
          className="mt-5 inline-block px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-sm"
        >
          図鑑一覧へ戻る
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="cyber-shimmer h-10 w-36 rounded-xl bg-slate-900 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="cyber-shimmer lg:col-span-5 h-[480px] rounded-3xl bg-slate-900/80 border border-slate-800" />
          <div className="cyber-shimmer lg:col-span-7 h-[480px] rounded-3xl bg-slate-900/80 border border-slate-800" />
        </div>
      </div>
    );
  }

  if (!data) {
    const notFound = error instanceof PokemonNotFoundError;
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-rose-300 font-bold text-lg">
          {notFound
            ? '対象のポケモンデータが見つかりませんでした。'
            : 'データの受信中にエラーが発生しました。'}
        </p>
        <div className="mt-6 flex items-center justify-center gap-4">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm"
          >
            一覧へ戻る
          </Link>
          {!notFound && (
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-sm cursor-pointer"
            >
              再試行
            </button>
          )}
        </div>
      </div>
    );
  }

  const primaryType = getTypeStyle(data.types[0] ?? 'normal');
  const secondaryType = data.types[1] ? getTypeStyle(data.types[1]) : primaryType;
  const rankBadge = getStatRank(data.totalStats);
  const caught = isFavorite(data.id);

  const prevId = data.id > 1 ? data.id - 1 : null;
  const nextId = data.id < MAX_POKEDEX_NUMBER ? data.id + 1 : null;

  return (
    <main className="relative max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Dynamic Ambient Aura Backdrop */}
      <div
        style={{
          background: `radial-gradient(circle at 25% 20%, ${primaryType.glow}, transparent 55%), radial-gradient(circle at 80% 70%, ${secondaryType.glow}, transparent 55%)`,
        }}
        className="pointer-events-none fixed inset-0 opacity-35 -z-10"
      />

      {/* Top Navigation & Prev/Next Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 text-slate-200 hover:text-white text-sm font-bold transition-all"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6 6-6-6 6-6" />
          </svg>
          <span>図鑑一覧</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline text-xs text-slate-500 mr-2">
            キーボード ← → で移動可能
          </span>
          {prevId ? (
            <Link
              to={`/pokemon/${prevId}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 text-xs sm:text-sm font-bold text-slate-200 transition-all"
            >
              <span>← No.{String(prevId).padStart(4, '0')}</span>
            </Link>
          ) : null}

          {nextId ? (
            <Link
              to={`/pokemon/${nextId}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 text-xs sm:text-sm font-bold text-slate-200 transition-all"
            >
              <span>No.{String(nextId).padStart(4, '0')} →</span>
            </Link>
          ) : null}
        </div>
      </div>

      {/* Main 2-Column Tactical HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Hologram Stage & Biometrics */}
        <section
          style={{
            borderColor: `${primaryType.color}55`,
            boxShadow: `0 24px 60px -15px rgba(0,0,0,0.8), 0 0 35px ${primaryType.glow}`,
          }}
          className="lg:col-span-5 relative overflow-hidden rounded-3xl border bg-gradient-to-b from-slate-900/95 via-[#0b1024]/95 to-[#070a18] p-6"
        >
          {/* Top Accent Strip */}
          <div
            style={{
              background: `linear-gradient(90deg, ${primaryType.color}, ${secondaryType.color})`,
            }}
            className="absolute top-0 left-0 right-0 h-1"
          />

          {/* Header Info */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    color: primaryType.color,
                    borderColor: `${primaryType.color}55`,
                  }}
                  className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-950/80 border"
                >
                  NO. {data.number}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  {data.genus}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-2">
                {data.japaneseName}
              </h1>
              <p
                style={{ fontFamily: 'var(--font-mono)' }}
                className="text-xs uppercase tracking-[0.22em] text-slate-400 mt-0.5"
              >
                {data.name}
              </p>
            </div>

            {/* Catch / Favorite Button */}
            <button
              type="button"
              onClick={() => toggleFavorite(data.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                caught
                  ? 'bg-amber-400/20 border-amber-400 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.4)]'
                  : 'bg-slate-950/80 border-slate-700 text-slate-400 hover:text-amber-300 hover:border-amber-400/50'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 2a8 8 0 0 1 7.93 7h-4.06a4 4 0 0 0-7.74 0H4.07A8 8 0 0 1 12 4Zm0 10a2 2 0 1 1 2-2 2 2 0 0 1-2 2Z" />
              </svg>
              <span>{caught ? 'GET済' : 'GET'}</span>
            </button>
          </div>

          {/* Holographic Projection Ring & Artwork */}
          <div className="relative my-6 h-64 sm:h-72 flex items-center justify-center">
            {/* Rotating Cyber Rings */}
            <div
              style={{ borderColor: `${primaryType.color}35` }}
              className="pointer-events-none absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-dashed animate-spin-slow"
            />
            <div
              style={{ borderColor: `${secondaryType.color}30` }}
              className="pointer-events-none absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border-2 border-dotted animate-spin-reverse-slow"
            />
            <div
              style={{
                background: `radial-gradient(circle, ${primaryType.glow}, transparent 70%)`,
              }}
              className="pointer-events-none absolute w-48 h-48 rounded-full blur-xl opacity-70"
            />

            <img
              src={isShiny ? data.shinyArtworkUrl : data.artworkUrl}
              alt={data.japaneseName}
              className="relative z-10 w-52 h-52 sm:w-60 sm:h-60 object-contain animate-float-slow drop-shadow-[0_18px_22px_rgba(0,0,0,0.85)]"
            />
          </div>

          {/* Interactive Media Bar: Shiny Toggle + Cry Audio Player */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => setIsShiny((prev) => !prev)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                isShiny
                  ? 'bg-amber-400/20 border-amber-400 text-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.35)]'
                  : 'bg-slate-950/80 border-slate-700/80 text-slate-300 hover:border-amber-400/50'
              }`}
            >
              <span>✨</span>
              <span>{isShiny ? '色違い表示中' : '色違いに切替'}</span>
            </button>

            <button
              type="button"
              onClick={handlePlayCry}
              disabled={!data.cryUrl}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-40 ${
                isPlayingCry
                  ? 'bg-cyan-400/25 border-cyan-300 text-cyan-200 shadow-[0_0_18px_rgba(56,189,248,0.4)]'
                  : 'bg-slate-950/80 border-slate-700/80 text-slate-300 hover:border-cyan-400/60'
              }`}
            >
              {isPlayingCry ? (
                <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                  <span className="w-1 h-3.5 bg-cyan-300 rounded-full animate-eq-1" />
                  <span className="w-1 h-3.5 bg-cyan-300 rounded-full animate-eq-2" />
                  <span className="w-1 h-3.5 bg-cyan-300 rounded-full animate-eq-3" />
                  <span className="w-1 h-3.5 bg-cyan-300 rounded-full animate-eq-4" />
                </span>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-cyan-400" aria-hidden="true">
                  <path d="M11 5 6 9H2v6h4l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7l1.4 1.4a7 7 0 0 0 0-9.8l-1.4 1.4Z" />
                </svg>
              )}
              <span>{isPlayingCry ? '再生中...' : '鳴き声を聞く'}</span>
            </button>
          </div>

          {/* Types */}
          <div className="flex items-center justify-center gap-2.5 mb-5">
            {data.types.map((t) => (
              <PokemonTypeLabel key={t} type={t} size="md" />
            ))}
          </div>

          {/* Biometric Grid: Height, Weight, Abilities */}
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-3">
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                HEIGHT // 高さ
              </span>
              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                className="text-lg font-extrabold text-white mt-0.5 block"
              >
                {data.heightMeters} m
              </span>
            </div>

            <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-3">
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                WEIGHT // 重さ
              </span>
              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                className="text-lg font-extrabold text-white mt-0.5 block"
              >
                {data.weightKg} kg
              </span>
            </div>
          </div>

          {/* Abilities */}
          <div className="mt-3 rounded-2xl bg-slate-950/75 border border-slate-800 p-3.5">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              ABILITIES // 特性
            </span>
            <div className="flex flex-wrap gap-2">
              {data.abilities.map((ab) => (
                <span
                  key={`${ab.name}-${ab.isHidden}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border ${
                    ab.isHidden
                      ? 'bg-violet-500/15 border-violet-400/40 text-violet-200'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  <span>{ab.name}</span>
                  {ab.isHidden && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-violet-500/30 text-violet-200">
                      夢特性
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Description, Base Stats, Matchups, Evolution */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Pokedex Entry Terminal */}
          <section className="rounded-3xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-6">
            <div className="flex items-center justify-between mb-3">
              <span
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xs font-bold tracking-widest text-cyan-400 uppercase"
              >
                POKÉDEX ENTRY // 生態ログ
              </span>
              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                className="text-[11px] text-slate-500"
              >
                VERIFIED RECORD
              </span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-slate-200">
              {data.description}
            </p>
          </section>

          {/* Base Stats + Hexagon Radar Chart */}
          <section className="rounded-3xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xs font-bold tracking-widest text-cyan-400 uppercase"
                >
                  COMBAT ANALYTICS // 種族値
                </span>
                <h2 className="text-lg font-extrabold text-white mt-0.5">
                  ステータス解析
                </h2>
              </div>

              {/* Total Base Stats & Rank Badge */}
              <div className="flex items-center gap-3 bg-slate-950/90 border border-slate-800 px-3.5 py-2 rounded-2xl">
                <div className="text-right">
                  <span className="block text-[10px] text-slate-400 font-bold">TOTAL</span>
                  <span
                    style={{ fontFamily: 'var(--font-mono)' }}
                    className="text-lg font-black text-white"
                  >
                    {data.totalStats}
                  </span>
                </div>
                <div
                  style={{
                    color: rankBadge.color,
                    borderColor: `${rankBadge.color}66`,
                    boxShadow: `0 0 14px ${rankBadge.color}33`,
                    fontFamily: 'var(--font-display)',
                  }}
                  className="w-10 h-10 rounded-xl border bg-slate-900 flex items-center justify-center text-base font-black"
                >
                  {rankBadge.rank}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Stat Bars */}
              <div className="md:col-span-7 space-y-3">
                {data.baseStats.map((stat) => {
                  const percentage = Math.min((stat.value / 255) * 100, 100);
                  return (
                    <div key={stat.key} className="flex items-center gap-3">
                      <span className="w-20 text-xs font-bold text-slate-300 text-right shrink-0">
                        {stat.label}
                      </span>
                      <span
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="w-9 text-xs font-extrabold text-white text-right shrink-0"
                      >
                        {stat.value}
                      </span>
                      <div className="flex-1 h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                        <div
                          style={{ width: `${percentage}%` }}
                          className={`h-full rounded-full bg-gradient-to-r ${getBarColor(stat.value)} transition-all duration-500`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Hexagon Radar */}
              <div className="md:col-span-5">
                <StatsRadarChart
                  stats={data.baseStats}
                  accentColor={primaryType.color}
                />
              </div>
            </div>
          </section>

          {/* Type Defense Matchups */}
          {matchups && (
            <section className="rounded-3xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-6">
              <span
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xs font-bold tracking-widest text-cyan-400 uppercase"
              >
                TYPE MATCHUPS // 防御相性
              </span>
              <h2 className="text-lg font-extrabold text-white mt-0.5 mb-4">
                受けるダメージ倍率
              </h2>

              <div className="space-y-3">
                {matchups.quadWeak.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ fontFamily: 'var(--font-mono)' }}
                      className="text-xs font-black px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 w-20 text-center"
                    >
                      4x 弱点
                    </span>
                    {matchups.quadWeak.map((t) => (
                      <PokemonTypeLabel key={t} type={t} size="sm" />
                    ))}
                  </div>
                )}

                {matchups.doubleWeak.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ fontFamily: 'var(--font-mono)' }}
                      className="text-xs font-black px-2.5 py-1 rounded-lg bg-orange-500/20 text-orange-300 border border-orange-500/40 w-20 text-center"
                    >
                      2x 弱点
                    </span>
                    {matchups.doubleWeak.map((t) => (
                      <PokemonTypeLabel key={t} type={t} size="sm" />
                    ))}
                  </div>
                )}

                {matchups.halfResist.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ fontFamily: 'var(--font-mono)' }}
                      className="text-xs font-black px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 w-20 text-center"
                    >
                      0.5x 耐性
                    </span>
                    {matchups.halfResist.map((t) => (
                      <PokemonTypeLabel key={t} type={t} size="sm" />
                    ))}
                  </div>
                )}

                {matchups.quarterResist.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ fontFamily: 'var(--font-mono)' }}
                      className="text-xs font-black px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 w-20 text-center"
                    >
                      0.25x 耐性
                    </span>
                    {matchups.quarterResist.map((t) => (
                      <PokemonTypeLabel key={t} type={t} size="sm" />
                    ))}
                  </div>
                )}

                {matchups.immune.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ fontFamily: 'var(--font-mono)' }}
                      className="text-xs font-black px-2.5 py-1 rounded-lg bg-slate-700/60 text-slate-300 border border-slate-600 w-20 text-center"
                    >
                      0x 無効
                    </span>
                    {matchups.immune.map((t) => (
                      <PokemonTypeLabel key={t} type={t} size="sm" />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Evolution Chain */}
          {data.evolutionChain && (
            <section className="rounded-3xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-6">
              <span
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xs font-bold tracking-widest text-cyan-400 uppercase"
              >
                EVOLUTION TREE // 進化系統
              </span>
              <h2 className="text-lg font-extrabold text-white mt-0.5 mb-3">
                進化ルート
              </h2>

              <EvolutionChain
                root={data.evolutionChain}
                currentPokemonId={data.id}
                accentColor={primaryType.color}
              />
            </section>
          )}
        </div>
      </div>
    </main>
  );
};

export default PokemonDetail;
