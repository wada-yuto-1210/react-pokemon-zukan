// src/App.tsx
import React from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import PokemonList from './pages/PokemonList';
import PokemonDetail from './pages/PokemonDetail';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Routes>
        <Route path="/" element={<PokemonList />} />
        <Route path="/pokemon/:id" element={<PokemonDetail />} />
        <Route
          path="*"
          element={
            <div className="p-4">
              <h2 className="text-xl">ページが見つかりません。</h2>
              <Link to="/" className="mt-3 inline-block text-blue-500 underline">
                一覧に戻る
              </Link>
            </div>
          }
        />
      </Routes>
    </div>
  );
};

export default App;