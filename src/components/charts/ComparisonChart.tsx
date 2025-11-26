import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface ComparisonChartProps {
  comparison: Record<string, { projected: number; actual: number; delta: number; deltaPercent: number }>;
}

export default function ComparisonChart({ comparison }: ComparisonChartProps) {
  const chartData = Object.entries(comparison).map(([key, value]) => ({
    name: key.toUpperCase(),
    Proyeksi: value.projected,
    Realisasi: value.actual,
    delta: value.deltaPercent,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border p-4 rounded-lg shadow-lg">
          <p className="font-semibold text-foreground mb-2">{data.name}</p>
          <p className="text-sm text-primary">Proyeksi: {payload[0].value.toLocaleString()}</p>
          <p className="text-sm text-accent">Realisasi: {payload[1].value.toLocaleString()}</p>
          <p className={`text-sm font-medium mt-1 ${data.delta > 0 ? 'text-success' : data.delta < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
            Selisih: {data.delta > 0 ? '+' : ''}{data.delta.toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Perbandingan Proyeksi vs Realisasi</CardTitle>
        <CardDescription>Analisis selisih kinerja keuangan</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 70 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
            <XAxis 
              dataKey="name" 
              angle={-45} 
              textAnchor="end" 
              height={100}
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <YAxis tick={{ fill: 'hsl(var(--foreground))' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="top" 
              height={36}
              iconType="circle"
              wrapperStyle={{ paddingBottom: '20px' }}
            />
            <Bar dataKey="Proyeksi" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
            <Bar dataKey="Realisasi" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
