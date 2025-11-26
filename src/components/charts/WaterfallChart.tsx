import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface WaterfallChartProps {
  mathematicalSum: number;
  aiPrediction: number;
  label: string;
}

export function WaterfallChart({ mathematicalSum, aiPrediction, label }: WaterfallChartProps) {
  const delta = aiPrediction - mathematicalSum;
  const deltaPercent = ((delta / mathematicalSum) * 100).toFixed(2);
  
  const data = [
    {
      name: 'Matematika (Awal)',
      value: mathematicalSum,
      cumulative: mathematicalSum,
      type: 'base'
    },
    {
      name: 'Koreksi AI',
      value: delta,
      cumulative: aiPrediction,
      type: delta >= 0 ? 'positive' : 'negative',
      base: mathematicalSum
    },
    {
      name: 'Proyeksi Final',
      value: aiPrediction,
      cumulative: aiPrediction,
      type: 'final'
    }
  ];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      notation: 'compact',
      maximumFractionDigits: 2
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload[0]) {
      const item = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-4">
          <p className="font-semibold text-foreground mb-2">{item.name}</p>
          <p className="text-sm text-muted-foreground">
            Nilai: {formatCurrency(item.value)}
          </p>
          {item.type === 'positive' || item.type === 'negative' ? (
            <p className={`text-sm font-medium ${item.type === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
              Delta: {item.type === 'positive' ? '+' : ''}{deltaPercent}%
            </p>
          ) : null}
        </div>
      );
    }
    return null;
  };

  const getBarColor = (type: string) => {
    switch(type) {
      case 'base': return 'hsl(var(--muted))';
      case 'positive': return 'hsl(142, 76%, 36%)';
      case 'negative': return 'hsl(0, 84%, 60%)';
      case 'final': return 'hsl(var(--primary))';
      default: return 'hsl(var(--muted))';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financial Bridge - {label}</CardTitle>
        <CardDescription>Transformasi dari Matematika ke AI Projection</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="name" 
              angle={-15}
              textAnchor="end"
              height={80}
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <YAxis 
              tickFormatter={formatCurrency}
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.type)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
