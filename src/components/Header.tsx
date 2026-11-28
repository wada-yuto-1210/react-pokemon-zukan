import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MAX_POKEDEX_NUMBER } from '../config';

interface HeaderProps {
  favoriteCount: number;
}

const Header: React.FC<HeaderProps> = ({ favoriteCount }) => {
  const navigate = useNavigate();

  const handleRandomEncounter = () => {
    const randomId = Math.floor(Math.random() * MAX_POKEDEX_NUMBER) + 1;
    void navigate(`/pokemon/${randomId}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-400/20 bg-[#070913]/85 backdrop-blur-xl">
      {/* Top glowing accent bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-rose-500 via-cyan-400 to-violet-500" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-slate-900/90 border border-cyan-400/40 shadow-[0_0_20px_rgba(56,189,248,0.3)] group-hover:border-cyan-300 group-hover:shadow-[0_0_25px_rgba(56,189,248,0.55)] transition-all">
            <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
              <path
                d="M3 12a9 9 0 0 1 18 0H3Z"
                fill="#f43f5e"
              />
              <path
                d="M3 12a9 9 0 0 0 18 0H3Z"
                fill="#e2e8f0"
              />
              <rect x="2.5" y="11.2" width="19" height="1.6" fill="#070913" />
              <circle cx="12" cy="12" r="3.4" fill="#070913" />
              <circle
                cx="12"
                cy="12"
                r="2"
                fill="#38bdf8"
                className="group-hover:fill-cyan-200 transition-colors"
              />
            </svg>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-lg sm:text-xl font-black tracking-wider bg-gradient-to-r from-white via-cyan-200 to-sky-400 bg-clip-text text-transparent"
              >
                POKÉDEX
              </span>
              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                className="hidden sm:inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-400/30"
              >
                OS v2.6
              </span>
            </div>
            <span className="text-[11px] text-slate-400 tracking-widest hidden sm:block">
              NEXT-GEN TACTICAL ENCYCLOPEDIA
            </span>
          </div>
        </Link>

        {/* Right HUD actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Caught / Favorites counter */}
          <Link
            to="/?filter=favorites"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/80 hover:border-amber-400/50 hover:bg-slate-800/90 transition-all text-xs sm:text-sm"
            title="ゲット済み（お気に入り）ポケモンを表示"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
            <span className="text-slate-300 font-medium hidden md:inline">CAUGHT</span>
            <span
              style={{ fontFamily: 'var(--font-mono)' }}
              className="font-bold text-amber-300"
            >
              {favoriteCount}
            </span>
          </Link>

          {/* Random encounter button */}
          <button
            type="button"
            onClick={handleRandomEncounter}
            className="group relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm text-slate-950 bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 hover:from-cyan-200 hover:to-indigo-300 shadow-[0_0_20px_rgba(56,189,248,0.35)] hover:shadow-[0_0_28px_rgba(56,189,248,0.65)] active:scale-95 transition-all cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"
              />
            </svg>
            <span>ランダム遭遇</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
