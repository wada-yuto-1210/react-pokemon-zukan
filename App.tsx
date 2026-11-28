import React from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import { useFavorites } from './hooks/useFavorites';
import PokemonDetail from './pages/PokemonDetail';
import PokemonList from './pages/PokemonList';

const App: React.FC = () => {
  const { favoriteIds } = useFavorites();

  return (
    <div className="min-h-screen bg-[#070913] bg-cyber-grid text-slate-100 flex flex-col">
      <div className="pointer-events-none fixed inset-0 bg-scanlines -z-10" />
      <Header favoriteCount={favoriteIds.length} />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<PokemonList />} />
          <Route path="/pokemon/:id" element={<PokemonDetail />} />
          <Route
            path="*"
            element={
              <div className="max-w-lg mx-auto px-4 py-24 text-center">
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-5xl font-black text-cyan-400"
                >
                  404
                </p>
                <h2 className="text-xl font-bold text-white mt-3">
                  指定されたセクター（ページ）が見つかりません
                </h2>
                <Link
                  to="/"
                  className="mt-6 inline-block px-6 py-3 rounded-xl bg-cyan-400 text-slate-950 font-bold text-sm hover:bg-cyan-300 transition-colors"
                >
                  図鑑ホームへ戻る
                </Link>
              </div>
            }
          />
        </Routes>
      </div>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <span style={{ fontFamily: 'var(--font-mono)' }}>
          POKÉDEX // OS — POWERED BY POKEAPI &amp; REACT 19
        </span>
      </footer>
    </div>
  );
};

export default App;
