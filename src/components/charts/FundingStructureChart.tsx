import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { BPRFinancialData } from "@/lib/hybridMatrixAlgo";

interface FundingStructureChartProps {
  bprList: BPRFinancialData[];
}

export function FundingStructureChart({ bprList }: FundingStructureChartProps) {
  const data = bprList.map(bpr => {
    const total = bpr.credit + bpr.dpk;
    return {
      name: bpr.name.length > 20 ? bpr.name.substring(0, 20) + '...' : bpr.name,
      fullName: bpr.name,
      'Kredit (KYD)': total > 0 ? (bpr.credit / total) * 100 : 0,
      'Dana Pihak Ketiga (DPK)': total > 0 ? (bpr.dpk / total) * 100 : 0,
      kyd: bpr.credit,
      dpk: bpr.dpk,
      ldr: bpr.ldr
    };
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload[0]) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-4">
          <p className="font-semibold text-foreground mb-2">{data.fullName}</p>
          <p className="text-sm text-muted-foreground">
            Kredit: {formatCurrency(data.kyd)} ({data['Kredit (KYD)'].toFixed(1)}%)
          </p>
          <p className="text-sm text-muted-foreground">
            DPK: {formatCurrency(data.dpk)} ({data['Dana Pihak Ketiga (DPK)'].toFixed(1)}%)
          </p>
          <p className="text-sm font-medium text-primary mt-1">
            LDR: {data.ldr.toFixed(2)}%
          </p>
          {data.ldr > 110 && (
            <p className="text-xs text-red-600 mt-1">⚠ Over-leveraged</p>
          )}
          {data.ldr < 80 && (
            <p className="text-xs text-amber-600 mt-1">⚠ Under-utilized</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Funding Structure</CardTitle>
        <CardDescription>Komposisi Kredit vs Dana untuk setiap BPR (100% Stacked)</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart 
            data={data} 
            layout="vertical"
            margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis 
              type="number" 
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <YAxis 
              type="category" 
              dataKey="name"
              width={110}
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="rect"
            />
            <Bar 
              dataKey="Kredit (KYD)" 
              stackId="funding" 
              fill="hsl(221, 83%, 53%)"
              radius={[0, 4, 4, 0]}
            />
            <Bar 
              dataKey="Dana Pihak Ketiga (DPK)" 
              stackId="funding" 
              fill="hsl(173, 80%, 40%)"
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
