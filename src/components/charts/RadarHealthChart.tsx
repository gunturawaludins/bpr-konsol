import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { MergerProjection } from '@/lib/hybridMatrixAlgo';

interface RadarHealthChartProps {
  projections: {
    pessimistic: MergerProjection;
    realistic: MergerProjection;
    optimistic: MergerProjection;
  };
}

export default function RadarHealthChart({ projections }: RadarHealthChartProps) {
  const normalizeValue = (value: number, metric: string) => {
    // Normalize to 0-100 scale for visualization
    switch (metric) {
      case 'NPL':
        return Math.max(0, 100 - (value / 5) * 100); // Lower is better, 5% = 0
      case 'LDR':
        return Math.abs(85 - value) <= 7 ? 100 : Math.max(0, 100 - Math.abs(85 - value) * 5); // 78-92 ideal
      case 'BOPO':
        return Math.max(0, 100 - (value / 80) * 100); // Lower is better, 80% = 0
      case 'ROA':
        return Math.min(100, (value / 3) * 100); // Higher is better, 3% = 100
      case 'CAR':
        return Math.min(100, (value / 20) * 100); // Higher is better, 20% = 100
      default:
        return value;
    }
  };

  const data = [
    {
      metric: 'NPL',
      'AI Projection': normalizeValue(projections.pessimistic.npl, 'NPL'),
      Matematis: normalizeValue(projections.realistic.npl, 'NPL'),
      Target: normalizeValue(projections.optimistic.npl, 'NPL'),
      fullMark: 100,
    },
    {
      metric: 'LDR',
      'AI Projection': normalizeValue(projections.pessimistic.ldr, 'LDR'),
      Matematis: normalizeValue(projections.realistic.ldr, 'LDR'),
      Target: normalizeValue(projections.optimistic.ldr, 'LDR'),
      fullMark: 100,
    },
    {
      metric: 'BOPO',
      'AI Projection': normalizeValue(projections.pessimistic.bopo, 'BOPO'),
      Matematis: normalizeValue(projections.realistic.bopo, 'BOPO'),
      Target: normalizeValue(projections.optimistic.bopo, 'BOPO'),
      fullMark: 100,
    },
    {
      metric: 'ROA',
      'AI Projection': normalizeValue(projections.pessimistic.roa, 'ROA'),
      Matematis: normalizeValue(projections.realistic.roa, 'ROA'),
      Target: normalizeValue(projections.optimistic.roa, 'ROA'),
      fullMark: 100,
    },
    {
      metric: 'CAR',
      'AI Projection': normalizeValue(projections.pessimistic.car, 'CAR'),
      Matematis: normalizeValue(projections.realistic.car, 'CAR'),
      Target: normalizeValue(projections.optimistic.car, 'CAR'),
      fullMark: 100,
    },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border p-3 rounded-lg shadow-lg">
          <p className="font-semibold text-foreground mb-1">{payload[0].payload.metric}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(1)}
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
        <CardTitle>Radar Kesehatan Rasio Keuangan</CardTitle>
        <CardDescription>Perbandingan kesehatan keuangan antar skenario (normalisasi 0-100)</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={450}>
          <RadarChart data={data}>
            <PolarGrid stroke="hsl(var(--border))" />
            <PolarAngleAxis 
              dataKey="metric" 
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 600 }}
            />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
            <Radar 
              name="AI Projection" 
              dataKey="AI Projection" 
              stroke="hsl(var(--destructive))" 
              fill="hsl(var(--destructive))" 
              fillOpacity={0.2}
              strokeWidth={2}
            />
            <Radar 
              name="Matematis" 
              dataKey="Matematis" 
              stroke="hsl(var(--primary))" 
              fill="hsl(var(--primary))" 
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Radar 
              name="Target" 
              dataKey="Target" 
              stroke="hsl(var(--success))" 
              fill="hsl(var(--success))" 
              fillOpacity={0.2}
              strokeWidth={2}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="circle"
            />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
