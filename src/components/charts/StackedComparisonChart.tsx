import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { BPRFinancialData } from "@/lib/hybridMatrixAlgo";

interface StackedComparisonChartProps {
  bprs: BPRFinancialData[];
  consolidated: BPRFinancialData;
  metric: 'assets' | 'credit' | 'dpk';
  title: string;
}

export const StackedComparisonChart = ({ bprs, consolidated, metric, title }: StackedComparisonChartProps) => {
  const formatCurrency = (value: number) => {
    if (value >= 1e9) return `${(value / 1e9).toFixed(1)}M`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}Jt`;
    return value.toLocaleString('id-ID');
  };

  const beforeData = bprs.map((bpr, idx) => ({
    name: bpr.name || `BPR ${idx + 1}`,
    value: bpr[metric],
  }));

  const consolidatedValue = consolidated[metric];
  const totalBefore = beforeData.reduce((sum, d) => sum + d.value, 0);

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  // Create chart data with both before and after
  const chartData = [
    { 
      category: 'Sebelum', 
      ...beforeData.reduce((acc, d, idx) => ({ ...acc, [`bpr${idx}`]: d.value }), {}) 
    },
    { 
      category: 'Sesudah', 
      consolidated: consolidatedValue 
    }
  ];

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="space-y-4">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="category" stroke="hsl(var(--foreground))" />
              <YAxis tickFormatter={formatCurrency} stroke="hsl(var(--foreground))" />
              <Tooltip 
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
              />
              <Legend />
              {beforeData.map((d, idx) => (
                <Bar key={idx} dataKey={`bpr${idx}`} stackId="a" fill={COLORS[idx % COLORS.length]} name={d.name} />
              ))}
              <Bar dataKey="consolidated" fill="hsl(var(--destructive))" name="Konsolidasi" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-muted/50 p-3 rounded-lg">
            <p className="text-muted-foreground">Total Before</p>
            <p className="text-xl font-bold">{formatCurrency(totalBefore)}</p>
          </div>
          <div className="bg-muted/50 p-3 rounded-lg">
            <p className="text-muted-foreground">After Consolidation</p>
            <p className="text-xl font-bold">{formatCurrency(consolidatedValue)}</p>
          </div>
        </div>
      </div>
    </Card>
  );
};
