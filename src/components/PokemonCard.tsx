import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTypeStyle } from '../pokemonTypesMap';
import type { PokemonSummary } from '../types/pokemon';
import { getPixelSpriteUrl } from '../utils/text';
import PokemonTypeLabel from './PokemonTypeLabel';

export type CardVisualMode = 'artwork' | 'shiny' | 'pixel';

interface PokemonCardProps {
  pokemon: PokemonSummary;
  visualMode: CardVisualMode;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
}

const PokemonCard: React.FC<PokemonCardProps> = ({
  pokemon,
  visualMode,
  isFavorite,
  onToggleFavorite,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const [imgFallback, setImgFallback] = useState(false);

  const primaryType = getTypeStyle(pokemon.types[0] ?? 'normal');
  const secondaryType = pokemon.types[1] ? getTypeStyle(pokemon.types[1]) : primaryType;

  const displayImage = imgFallback
    ? getPixelSpriteUrl(pokemon.id)
    : visualMode === 'shiny'
      ? pokemon.shinyArtworkUrl
      : visualMode === 'pixel'
        ? pokemon.spriteUrl
        : pokemon.artworkUrl;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -9;
    const rotateY = ((x - centerX) / centerX) * 9;
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setTilt({ rotateX, rotateY, glareX, glareY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const handleFavoriteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite(pokemon.id);
  };

  return (
    <Link
      to={`/pokemon/${pokemon.id}`}
      className="block focus:outline-none group"
    >
      <div
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: isHovered
            ? `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateY(-4px)`
            : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)',
          borderColor: isHovered ? primaryType.color : 'rgba(148, 163, 184, 0.16)',
          boxShadow: isHovered
            ? `0 18px 36px -10px rgba(0,0,0,0.75), 0 0 24px ${primaryType.glow}`
            : '0 8px 24px -8px rgba(0, 0, 0, 0.5)',
        }}
        className="relative overflow-hidden rounded-2xl border bg-gradient-to-b from-slate-900/95 via-[#0c1226]/95 to-[#080c1a] p-4 transition-all duration-200 ease-out"
      >
        {/* Dynamic Holographic Glare Overlay */}
        <div
          style={{
            opacity: isHovered ? 0.32 : 0,
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.65), transparent 60%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200 z-20"
        />

        {/* Ambient Type Radial Glow */}
        <div
          style={{
            background: `radial-gradient(circle at 50% 35%, ${primaryType.glow}, transparent 70%)`,
          }}
          className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 w-44 h-44 opacity-50 group-hover:opacity-90 transition-opacity"
        />

        {/* Top Corner HUD Line */}
        <div
          style={{
            background: `linear-gradient(90deg, ${primaryType.color}, ${secondaryType.color})`,
          }}
          className="absolute top-0 left-0 right-0 h-[3px] opacity-80"
        />

        {/* Header Row: Number + Favorite Toggle */}
        <div className="relative z-10 flex items-center justify-between">
          <span
            style={{ fontFamily: 'var(--font-mono)' }}
            className="text-xs font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-950/70 text-slate-300 border border-slate-700/60"
          >
            #{pokemon.number}
          </span>

          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={isFavorite ? 'ゲット解除' : 'ゲット登録'}
            title={isFavorite ? 'ゲット済み' : 'ゲットする'}
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
              isFavorite
                ? 'bg-amber-400/20 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.45)] scale-105'
                : 'bg-slate-950/60 border-slate-700/70 text-slate-500 hover:text-amber-300 hover:border-amber-400/50'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 2a8 8 0 0 1 7.93 7h-4.06a4 4 0 0 0-7.74 0H4.07A8 8 0 0 1 12 4Zm0 10a2 2 0 1 1 2-2 2 2 0 0 1-2 2Z" />
            </svg>
          </button>
        </div>

        {/* Giant Watermark Pokedex Number */}
        <div
          style={{ fontFamily: 'var(--font-display)' }}
          className="pointer-events-none select-none absolute top-9 left-1/2 -translate-x-1/2 text-5xl font-black text-white/[0.04] tracking-tighter"
        >
          {pokemon.number}
        </div>

        {/* Pokemon Image Stage */}
        <div className="relative z-10 my-2 h-32 flex items-center justify-center">
          <img
            src={displayImage}
            alt={pokemon.japaneseName}
            loading="lazy"
            onError={() => setImgFallback(true)}
            style={{
              imageRendering: visualMode === 'pixel' ? 'pixelated' : 'auto',
            }}
            className={`object-contain transition-transform duration-300 group-hover:scale-110 drop-shadow-[0_10px_14px_rgba(0,0,0,0.75)] ${
              visualMode === 'pixel' ? 'w-28 h-28' : 'w-28 h-28 sm:w-32 sm:h-32'
            }`}
          />

          {visualMode === 'shiny' && (
            <span className="absolute bottom-1 right-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40 backdrop-blur-sm">
              ✨ SHINY
            </span>
          )}
        </div>

        {/* Name & English Subtitle */}
        <div className="relative z-10 text-center mt-1">
          <p
            style={{ fontFamily: 'var(--font-mono)' }}
            className="text-[10px] uppercase tracking-widest text-slate-400 truncate"
          >
            {pokemon.name}
          </p>
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight truncate group-hover:text-cyan-200 transition-colors">
            {pokemon.japaneseName}
          </h2>
        </div>

        {/* Type Badges */}
        <div className="relative z-10 mt-3 flex items-center justify-center gap-1.5 flex-wrap">
          {pokemon.types.map((typeKey) => (
            <PokemonTypeLabel key={typeKey} type={typeKey} size="sm" />
          ))}
        </div>
      </div>
    </Link>
  );
};

export default PokemonCard;
