import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { BPRFinancialData } from "@/lib/hybridMatrixAlgo";

interface DivergingBarChartProps {
  bprs: BPRFinancialData[];
  consolidated: BPRFinancialData;
}

export const DivergingBarChart = ({ bprs, consolidated }: DivergingBarChartProps) => {
  const metrics = [
    { key: 'npl' as const, label: 'NPL', isLowerBetter: true },
    { key: 'ldr' as const, label: 'LDR', isLowerBetter: false },
    { key: 'bopo' as const, label: 'BOPO', isLowerBetter: true },
    { key: 'roa' as const, label: 'ROA', isLowerBetter: false },
    { key: 'car' as const, label: 'CAR/KPMM', isLowerBetter: false },
  ];

  const data = bprs.map((bpr, idx) => {
    const row: any = {
      name: bpr.name || `BPR ${idx + 1}`,
    };
    
    metrics.forEach(metric => {
      const deviation = bpr[metric.key] - consolidated[metric.key];
      row[metric.label] = deviation;
    });
    
    return row;
  });

  const getBarColor = (value: number, isLowerBetter: boolean) => {
    if (Math.abs(value) < 0.5) return 'hsl(var(--muted-foreground))';
    const isGood = isLowerBetter ? value < 0 : value > 0;
    return isGood ? 'hsl(var(--chart-1))' : 'hsl(var(--destructive))';
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-2">Deviasi Rasio TKS dari Hasil Konsolidasi</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Menunjukkan seberapa jauh setiap BPR berbeda dari hasil konsolidasi (dalam poin persentase)
      </p>
      <div className="space-y-6">
        {metrics.map(metric => (
          <div key={metric.key}>
            <p className="text-sm font-medium mb-2">{metric.label}</p>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: 80, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--foreground))" tickFormatter={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`} />
                  <YAxis type="category" dataKey="name" stroke="hsl(var(--foreground))" width={70} />
                  <Tooltip 
                    formatter={(value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`}
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                  />
                  <ReferenceLine x={0} stroke="hsl(var(--border))" strokeWidth={2} />
                  <Bar dataKey={metric.label}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getBarColor(entry[metric.label], metric.isLowerBetter)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
