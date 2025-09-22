
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area } from 'recharts';
import { SalaryDataPoint } from '../types';

interface SalaryChartProps {
  data: SalaryDataPoint[];
}

const SalaryChart: React.FC<SalaryChartProps> = ({ data }) => {
  return (
    <div className="w-full h-80 bg-gray-800/50 p-4 rounded-lg">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
          <XAxis dataKey="year" stroke="#A0AEC0" />
          <YAxis stroke="#A0AEC0" tickFormatter={(value) => `$${Number(value) / 1000}k`} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #2D3748', color: '#E2E8F0' }}
            labelStyle={{ color: '#A0AEC0' }}
            formatter={(value, name) => {
              const formattedValue = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value));
              const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1');
              return [formattedValue, capitalizedName];
            }}
          />
          <Legend wrapperStyle={{ color: '#E2E8F0' }} />
          <Area type="monotone" dataKey="confidence" stroke={false} fill="#4A5568" fillOpacity={0.3} name="Confidence Interval" />
          <Line type="monotone" dataKey="salary" stroke="#38B2AC" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} name="Projected Salary" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SalaryChart;
