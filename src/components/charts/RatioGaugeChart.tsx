import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface RatioGaugeChartProps {
  title: string;
  value: number;
  target: { min?: number; max?: number; ideal?: number };
  label: string;
}

export default function RatioGaugeChart({ title, value, target, label }: RatioGaugeChartProps) {
  const getHealthStatus = () => {
    if (target.min !== undefined && target.max !== undefined) {
      return value >= target.min && value <= target.max;
    }
    if (target.min !== undefined) {
      return value >= target.min;
    }
    if (target.max !== undefined) {
      return value <= target.max;
    }
    return true;
  };

  const isHealthy = getHealthStatus();
  const percentage = Math.min(100, (value / (target.ideal || 100)) * 100);

  const data = [
    { name: 'Value', value: percentage },
    { name: 'Remaining', value: 100 - percentage },
  ];

  const COLORS = [
    isHealthy ? 'hsl(var(--success))' : 'hsl(var(--warning))',
    'hsl(var(--muted))',
  ];

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                startAngle={180}
                endAngle={0}
                innerRadius={50}
                outerRadius={70}
                paddingAngle={0}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center" style={{ marginTop: '-20px' }}>
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground">{value.toFixed(2)}%</div>
              <div className="text-xs text-muted-foreground mt-1">{label}</div>
            </div>
          </div>
        </div>
        <div className="mt-4 text-center">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
            isHealthy ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
          }`}>
            {isHealthy ? '✓ SEHAT' : '⚠ PERHATIAN'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
