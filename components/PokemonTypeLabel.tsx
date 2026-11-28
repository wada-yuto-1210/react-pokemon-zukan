import React from 'react';
import { getTypeStyle } from '../pokemonTypesMap';
import TypeIcon from './TypeIcon';

interface PokemonTypeLabelProps {
  type: string;
  size?: 'sm' | 'md';
}

const PokemonTypeLabel: React.FC<PokemonTypeLabelProps> = ({ type, size = 'md' }) => {
  const style = getTypeStyle(type);

  const sizeClasses =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-[11px] gap-1'
      : 'px-3.5 py-1 text-xs gap-1.5';

  return (
    <span
      style={{
        background: `linear-gradient(135deg, ${style.gradientFrom}, ${style.gradientTo})`,
        color: style.textColor,
        boxShadow: `0 0 14px ${style.glow}`,
      }}
      className={`inline-flex items-center justify-center rounded-full font-bold tracking-wider uppercase shadow-sm select-none ${sizeClasses}`}
    >
      <TypeIcon type={style.type} className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{style.jaType}</span>
    </span>
  );
};

export default PokemonTypeLabel;
