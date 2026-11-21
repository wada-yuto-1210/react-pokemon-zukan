// src/components/Header.tsx
import React from 'react';
import { Link } from 'react-router-dom';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-10 bg-brand border-b-4 border-brand-dark shadow-sm">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-3 text-gray-900 hover:opacity-80 transition-opacity"
        >
          {/* モンスターボールアイコン */}
          <svg
            viewBox="0 0 24 24"
            className="w-8 h-8 shrink-0"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" fill="#ffffff" stroke="#111827" strokeWidth="2" />
            <path d="M2 12h20a10 10 0 0 0-20 0Z" fill="#ef4444" stroke="#111827" strokeWidth="2" />
            <line x1="2" y1="12" x2="22" y2="12" stroke="#111827" strokeWidth="2" />
            <circle cx="12" cy="12" r="3" fill="#ffffff" stroke="#111827" strokeWidth="2" />
          </svg>

          <span className="text-xl sm:text-2xl font-bold tracking-tight">
            Reactポケモン図鑑
          </span>
        </Link>

        <nav>
          <Link
            to="/"
            className="text-sm font-bold text-gray-900 px-3 py-1.5 rounded-md hover:bg-brand-dark/20 transition-colors"
          >
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;