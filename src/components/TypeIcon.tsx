import React from 'react';
import type { PokemonTypeKey } from '../pokemonTypesMap';

interface TypeIconProps {
  type: PokemonTypeKey | string;
  className?: string;
}

const TypeIcon: React.FC<TypeIconProps> = ({ type, className = 'w-3.5 h-3.5' }) => {
  const key = type.toLowerCase();

  switch (key) {
    case 'fire':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12.9 2.2c.3 3.1-1.3 5.2-3 6.9-1.5 1.5-2.9 3.1-2.9 5.5 0 3.2 2.5 5.9 5.8 5.9 3.6 0 6.2-2.8 6.2-6.5 0-3.3-1.8-6.4-4.6-8.9.2 1.6-.4 2.9-1.5 3.6.5-2.1.4-4.4 0-6.5Z" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5C12 2.5 5 10.4 5 15.2A7 7 0 0 0 19 15.2C19 10.4 12 2.5 12 2.5Zm-2.2 13.7a3.2 3.2 0 0 1-1.6-2.8h1.8a1.5 1.5 0 0 0 .8 1.3l-1 1.5Z" />
        </svg>
      );
    case 'grass':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.8 4.2C13 4.4 7.3 7.7 5.2 13.5c-.6 1.7-.7 3.5-.3 5.1l3.6-3.6c1.5-1.5 3.8-2.4 6.2-2.4-2.1.9-3.9 2.2-5.1 3.8l-3.4 3.4c1.8.4 3.8.2 5.7-.6 5.5-2.3 8.1-8.1 7.9-15Z" />
        </svg>
      );
    case 'electric':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 2 4.5 13.5h6.3L9.5 22l10-12h-6.4L13.5 2Z" />
        </svg>
      );
    case 'ice':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2 16 7.5 21.5 12 16 16.5 12 22 8 16.5 2.5 12 8 7.5 12 2Zm0 4.5L8.2 12 12 17.5 15.8 12 12 6.5Z" />
        </svg>
      );
    case 'fighting':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7 6a2 2 0 0 1 2 2v3h1V7a2 2 0 1 1 4 0v4h1V8a2 2 0 1 1 4 0v6.5c0 3.3-2.7 6-6 6h-2.5c-3 0-5.5-2.5-5.5-5.5V9.5A2 2 0 0 1 7 6Z" />
        </svg>
      );
    case 'poison':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 3a7 7 0 0 0-5.4 11.4c.5.7.9 1.5.9 2.4V18a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2v-1.2c0-.9.4-1.7.9-2.4A7 7 0 0 0 12 3Zm-2.5 8.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
        </svg>
      );
    case 'ground':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="m14.5 5 6.5 12H8l6.5-12ZM7 10l4 7H3l4-7Zm-4 9h18v2H3v-2Z" />
        </svg>
      );
    case 'flying':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21 5c-5.5.4-10.2 3-13.2 7.2L3 14.5l4.2 1.2L6 20l4.5-3.2c4.4-1.6 8.3-5.6 10.5-11.8Z" />
        </svg>
      );
    case 'psychic':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 5C6.8 5 2.7 8.4 1.5 12c1.2 3.6 5.3 7 10.5 7s9.3-3.4 10.5-7C21.3 8.4 17.2 5 12 5Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
        </svg>
      );
    case 'bug':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M15 6.3 17 4l-1.4-1.3-2.2 2.4a5.4 5.4 0 0 0-2.8 0L8.4 2.7 7 4l2 2.3A5 5 0 0 0 7 10v4a5 5 0 0 0 10 0v-4a5 5 0 0 0-2-3.7ZM11 10h2v7h-2v-7Z" />
        </svg>
      );
    case 'rock':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M9.5 3.5 16 4.8l4.5 5.7-2 8.2-7.5 2.3-6.5-4.2-1-7.8 6-5.5Z" />
        </svg>
      );
    case 'ghost':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 3a7.5 7.5 0 0 0-7.5 7.5V20l2.5-2 2.5 2 2.5-2 2.5 2 2.5-2 2.5 2v-9.5A7.5 7.5 0 0 0 12 3Zm-2.5 8a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm5 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z" />
        </svg>
      );
    case 'dragon':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2 5 9l3.5 2L6 17l6 5 6-5-2.5-6L19 9l-7-7Zm0 5.5 2.8 3.5L12 15.5 9.2 11 12 7.5Z" />
        </svg>
      );
    case 'dark':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M14.5 3.2A8.8 8.8 0 1 0 20.8 16 7.2 7.2 0 0 1 14.5 3.2Z" />
        </svg>
      );
    case 'steel':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5 20.2 7.2v9.6L12 21.5l-8.2-4.7V7.2L12 2.5Zm0 5.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
        </svg>
      );
    case 'fairy':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="m12 2 2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7" />
        </svg>
      );
  }
};

export default TypeIcon;
