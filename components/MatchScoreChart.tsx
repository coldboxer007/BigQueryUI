import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface MatchScoreChartProps {
  skills: number;
  experience: number;
  education: number;
}

const MatchScoreChart: React.FC<MatchScoreChartProps> = ({ skills, experience, education }) => {
  const data = [
    { subject: 'Skills', score: skills, fullMark: 100 },
    { subject: 'Experience', score: experience, fullMark: 100 },
    { subject: 'Education', score: education, fullMark: 100 },
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
        <PolarGrid stroke="#4A5568" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: '#A0AEC0', fontSize: 11 }} />
        <Tooltip
            contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #2D3748', color: '#E2E8F0', fontSize: '12px' }}
            labelStyle={{ color: '#A0AEC0' }}
        />
        <Radar dataKey="score" stroke="#38B2AC" fill="#38B2AC" fillOpacity={0.6} />
      </RadarChart>
    </ResponsiveContainer>
  );
};

export default MatchScoreChart;
