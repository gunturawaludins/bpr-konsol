import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { MergerProjection } from '@/lib/hybridMatrixAlgo';

interface ProjectionLineChartProps {
  projections: {
    pessimistic: MergerProjection;
    realistic: MergerProjection;
    optimistic: MergerProjection;
  };
}

export default function ProjectionLineChart({ projections }: ProjectionLineChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      notation: 'compact',
      compactDisplay: 'short',
      maximumFractionDigits: 1,
    }).format(value);
  };

  const data = [
    {
      name: 'Aset',
      'AI Projection': projections.pessimistic.assets,
      Matematis: projections.realistic.assets,
      Target: projections.optimistic.assets,
    },
    {
      name: 'Kredit',
      'AI Projection': projections.pessimistic.credit,
      Matematis: projections.realistic.credit,
      Target: projections.optimistic.credit,
    },
    {
      name: 'DPK',
      'AI Projection': projections.pessimistic.dpk,
      Matematis: projections.realistic.dpk,
      Target: projections.optimistic.dpk,
    },
    {
      name: 'Modal',
      'AI Projection': projections.pessimistic.equity,
      Matematis: projections.realistic.equity,
      Target: projections.optimistic.equity,
    },
    {
      name: 'Laba',
      'AI Projection': projections.pessimistic.profit,
      Matematis: projections.realistic.profit,
      Target: projections.optimistic.profit,
    },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border p-4 rounded-lg shadow-lg">
          <p className="font-semibold text-foreground mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Proyeksi Keuangan Multi-Skenario</CardTitle>
        <CardDescription>Perbandingan nilai proyeksi keuangan dalam 3 skenario</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
            <XAxis 
              dataKey="name" 
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <YAxis 
              tick={{ fill: 'hsl(var(--foreground))' }}
              tickFormatter={formatCurrency}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="top" 
              height={36}
              iconType="line"
              wrapperStyle={{ paddingBottom: '10px' }}
            />
            <Line 
              type="monotone" 
              dataKey="AI Projection" 
              stroke="hsl(var(--destructive))" 
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--destructive))', r: 5 }}
              activeDot={{ r: 7 }}
            />
            <Line 
              type="monotone" 
              dataKey="Matematis" 
              stroke="hsl(var(--primary))" 
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--primary))', r: 5 }}
              activeDot={{ r: 7 }}
            />
            <Line 
              type="monotone" 
              dataKey="Target" 
              stroke="hsl(var(--success))" 
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--success))', r: 5 }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
