import { Card } from "@/components/ui/card";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { BPRFinancialData } from "@/lib/hybridMatrixAlgo";

interface LollipopComparisonChartProps {
  bprs: BPRFinancialData[];
  consolidated: BPRFinancialData;
  metric: 'npl' | 'ldr' | 'bopo' | 'roa' | 'car';
  title: string;
  unit: '%';
  isLowerBetter?: boolean;
}

export const LollipopComparisonChart = ({ bprs, consolidated, metric, title, isLowerBetter = false }: LollipopComparisonChartProps) => {
  const data = bprs.map((bpr, idx) => ({
    name: bpr.name || `BPR ${idx + 1}`,
    value: bpr[metric],
    index: idx,
  }));

  const consolidatedValue = consolidated[metric];

  const getColor = (value: number) => {
    const better = isLowerBetter ? value < consolidatedValue : value > consolidatedValue;
    return better ? 'hsl(var(--chart-1))' : 'hsl(var(--destructive))';
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ left: 20, right: 20, top: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              type="category" 
              dataKey="name" 
              stroke="hsl(var(--foreground))"
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis type="number" dataKey="value" stroke="hsl(var(--foreground))" domain={['auto', 'auto']} />
            <Tooltip 
              formatter={(value: number) => `${value.toFixed(2)}%`}
              contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
            />
            <ReferenceLine y={consolidatedValue} stroke="hsl(var(--primary))" strokeWidth={3} strokeDasharray="5 5" label={{ value: `After: ${consolidatedValue.toFixed(2)}%`, position: 'right' }} />
            <Scatter data={data} fill="hsl(var(--chart-1))">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.value)} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 text-center">
        <p className="text-sm text-muted-foreground">
          After Consolidation: <span className="font-bold text-foreground">{consolidatedValue.toFixed(2)}%</span>
        </p>
      </div>
    </Card>
  );
};
