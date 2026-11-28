import React from 'react';
import { Link } from 'react-router-dom';
import type { EvolutionStageNode } from '../types/pokemon';
import { formatPokedexNumber } from '../utils/text';

interface EvolutionChainProps {
  root: EvolutionStageNode;
  currentPokemonId: number;
  accentColor: string;
}

const EvolutionNodeCard: React.FC<{
  node: EvolutionStageNode;
  currentPokemonId: number;
  accentColor: string;
}> = ({ node, currentPokemonId, accentColor }) => {
  const isCurrent = node.id === currentPokemonId;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3">
      {/* Evolution trigger arrow if this is an evolved form */}
      {node.conditionLabel && (
        <div className="flex flex-col items-center justify-center px-2 py-1 text-slate-400">
          <span
            style={{ fontFamily: 'var(--font-mono)' }}
            className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800/90 border border-slate-700 text-cyan-300 whitespace-nowrap mb-1"
          >
            {node.conditionLabel}
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            className="w-5 h-5 rotate-90 sm:rotate-0 text-slate-500"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </div>
      )}

      {/* Pokemon Node Card */}
      <Link
        to={`/pokemon/${node.id}`}
        style={{
          borderColor: isCurrent ? accentColor : 'rgba(148, 163, 184, 0.2)',
          boxShadow: isCurrent ? `0 0 20px ${accentColor}40` : 'none',
        }}
        className={`group flex flex-col items-center p-3 rounded-2xl border transition-all min-w-[116px] ${
          isCurrent
            ? 'bg-slate-800/90 scale-105'
            : 'bg-slate-900/70 hover:bg-slate-800/80 hover:-translate-y-1'
        }`}
      >
        <span
          style={{ fontFamily: 'var(--font-mono)' }}
          className="text-[10px] text-slate-400"
        >
          #{formatPokedexNumber(node.id)}
        </span>
        <img
          src={node.imageUrl}
          alt={node.japaneseName}
          loading="lazy"
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain my-1 group-hover:scale-110 transition-transform drop-shadow-[0_6px_8px_rgba(0,0,0,0.6)]"
        />
        <span className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-200 transition-colors">
          {node.japaneseName}
        </span>
      </Link>

      {/* Children (supports branching evolutions like Eevee!) */}
      {node.evolvesTo.length > 0 && (
        <div className="flex flex-col gap-3">
          {node.evolvesTo.map((child) => (
            <EvolutionNodeCard
              key={child.id}
              node={child}
              currentPokemonId={currentPokemonId}
              accentColor={accentColor}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const EvolutionChain: React.FC<EvolutionChainProps> = ({
  root,
  currentPokemonId,
  accentColor,
}) => {
  return (
    <div className="overflow-x-auto py-2">
      <div className="inline-flex items-center justify-center min-w-full">
        <EvolutionNodeCard
          node={root}
          currentPokemonId={currentPokemonId}
          accentColor={accentColor}
        />
      </div>
    </div>
  );
};

export default EvolutionChain;
