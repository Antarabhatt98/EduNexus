import React from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { LEGACY_DIMENSION_META } from '../data/challenges';
import { RubricDimensionMeta, SkillScores } from '../types/edunexus';

interface SkillRadarChartProps {
  scores: SkillScores;
  dimensions?: RubricDimensionMeta[];
  height?: number;
  label?: string;
}

export const SkillRadarChart: React.FC<SkillRadarChartProps> = ({
  scores,
  dimensions = LEGACY_DIMENSION_META,
  height = 300,
  label = 'Skill Score',
}) => {
  const data = dimensions.map((dim) => ({
    dimension: dim.short || dim.label,
    score: typeof scores[dim.key] === 'number' ? scores[dim.key] : 0,
    fullMark: 100,
  }));

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="rgba(255,255,255,0.14)" strokeDasharray="3 3" />
          <PolarAngleAxis
            dataKey="dimension"
            tick={{ fill: '#E9D5FF', fontSize: 11, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#C4B5FD', fontSize: 10 }}
            tickCount={6}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(18, 8, 27, 0.92)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: '12px',
              color: '#F8FAFC',
              fontSize: '12px',
              padding: '8px 12px',
            }}
            formatter={(value: number) => [`${value} / 100`, label]}
          />
          <Radar
            name={label}
            dataKey="score"
            stroke="#EC4899"
            strokeWidth={2.5}
            fill="url(#edunexusRadarGradient)"
            fillOpacity={0.55}
          />
          <defs>
            <linearGradient id="edunexusRadarGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A855F7" stopOpacity={0.75} />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity={0.45} />
            </linearGradient>
          </defs>
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};
