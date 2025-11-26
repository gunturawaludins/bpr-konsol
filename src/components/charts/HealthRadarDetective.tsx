import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface HealthRadarDetectiveProps {
  beforeMerger: {
    npl: number;
    ldr: number;
    bopo: number;
    car: number;
    roa: number;
  };
  afterMerger: {
    npl: number;
    ldr: number;
    bopo: number;
    car: number;
    roa: number;
  };
}

export function HealthRadarDetective({ beforeMerger, afterMerger }: HealthRadarDetectiveProps) {
  // Normalize values to 0-100 scale for better visualization
  const normalizeValue = (value: number, metric: string) => {
    switch(metric) {
      case 'NPL': return Math.min(value * 10, 100); // NPL: lower is better
      case 'BOPO': return Math.min(value, 100); // BOPO: already percentage
      case 'LDR': return Math.min(value, 100); // LDR: already percentage
      case 'CAR': return Math.min(value, 100); // CAR: already percentage
      case 'ROA': return Math.min(value * 20, 100); // ROA: amplify for visibility
      default: return value;
    }
  };

  const data = [
    {
      metric: 'NPL',
      'Rata-rata Tertimbang': normalizeValue(beforeMerger.npl, 'NPL'),
      'Pasca Merger': normalizeValue(afterMerger.npl, 'NPL'),
      fullMark: 100,
    },
    {
      metric: 'LDR',
      'Rata-rata Tertimbang': normalizeValue(beforeMerger.ldr, 'LDR'),
      'Pasca Merger': normalizeValue(afterMerger.ldr, 'LDR'),
      fullMark: 100,
    },
    {
      metric: 'BOPO',
      'Rata-rata Tertimbang': normalizeValue(beforeMerger.bopo, 'BOPO'),
      'Pasca Merger': normalizeValue(afterMerger.bopo, 'BOPO'),
      fullMark: 100,
    },
    {
      metric: 'CAR',
      'Rata-rata Tertimbang': normalizeValue(beforeMerger.car, 'CAR'),
      'Pasca Merger': normalizeValue(afterMerger.car, 'CAR'),
      fullMark: 100,
    },
    {
      metric: 'ROA',
      'Rata-rata Tertimbang': normalizeValue(beforeMerger.roa, 'ROA'),
      'Pasca Merger': normalizeValue(afterMerger.roa, 'ROA'),
      fullMark: 100,
    },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload[0]) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-4">
          <p className="font-semibold text-foreground mb-2">{payload[0].payload.metric}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(2)}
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
        <CardTitle>Health Radar - Profil Risiko</CardTitle>
        <CardDescription>Perbandingan kesehatan finansial sebelum dan sesudah merger</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <RadarChart data={data}>
            <PolarGrid stroke="hsl(var(--border))" />
            <PolarAngleAxis 
              dataKey="metric" 
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 600 }}
            />
            <PolarRadiusAxis 
              angle={90} 
              domain={[0, 100]}
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <Radar
              name="Rata-rata Tertimbang"
              dataKey="Rata-rata Tertimbang"
              stroke="hsl(var(--muted-foreground))"
              fill="hsl(var(--muted))"
              fillOpacity={0.3}
              strokeWidth={2}
              strokeDasharray="5 5"
            />
            <Radar
              name="Pasca Merger"
              dataKey="Pasca Merger"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.4}
              strokeWidth={2}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
