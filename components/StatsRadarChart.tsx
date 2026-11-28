import React from 'react';
import type { PokemonStatItem } from '../types/pokemon';

interface StatsRadarChartProps {
  stats: PokemonStatItem[];
  accentColor: string;
}

const MAX_STAT_SCALE = 200;

const StatsRadarChart: React.FC<StatsRadarChartProps> = ({ stats, accentColor }) => {
  const size = 260;
  const center = size / 2;
  const radius = 86;
  const totalAxes = stats.length;

  const getPoint = (index: number, valueRatio: number) => {
    const angle = (Math.PI * 2 * index) / totalAxes - Math.PI / 2;
    const r = radius * Math.min(valueRatio, 1.15);
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const gridLevels = [0.25, 0.5, 0.75, 1];

  const dataPoints = stats.map((stat, idx) =>
    getPoint(idx, stat.value / MAX_STAT_SCALE)
  );
  const polygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[260px] h-auto overflow-visible"
        role="img"
        aria-label="種族値レーダーチャート"
      >
        {/* Background concentric hexagons */}
        {gridLevels.map((level) => {
          const pts = stats
            .map((_, idx) => {
              const p = getPoint(idx, level);
              return `${p.x},${p.y}`;
            })
            .join(' ');
          return (
            <polygon
              key={level}
              points={pts}
              fill={level === 1 ? 'rgba(15, 23, 42, 0.5)' : 'none'}
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis lines */}
        {stats.map((stat, idx) => {
          const end = getPoint(idx, 1);
          return (
            <line
              key={stat.key}
              x1={center}
              y1={center}
              x2={end.x}
              y2={end.y}
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth="1"
            />
          );
        })}

        {/* Stat polygon */}
        <polygon
          points={polygonPoints}
          fill={accentColor}
          fillOpacity="0.28"
          stroke={accentColor}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Vertex dots */}
        {dataPoints.map((pt, idx) => (
          <circle
            key={stats[idx].key}
            cx={pt.x}
            cy={pt.y}
            r="4"
            fill="#ffffff"
            stroke={accentColor}
            strokeWidth="2"
          />
        ))}

        {/* Axis Labels */}
        {stats.map((stat, idx) => {
          const labelPos = getPoint(idx, 1.28);
          return (
            <g key={stat.key}>
              <text
                x={labelPos.x}
                y={labelPos.y - 5}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#cbd5e1"
                fontSize="10"
                fontWeight="700"
              >
                {stat.label}
              </text>
              <text
                x={labelPos.x}
                y={labelPos.y + 8}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={accentColor}
                fontSize="11"
                fontWeight="800"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {stat.value}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default StatsRadarChart;
