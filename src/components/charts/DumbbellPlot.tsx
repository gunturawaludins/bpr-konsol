import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, Scatter, Line } from 'recharts';

interface DumbbellPlotProps {
  comparison: Record<string, {
    projected: number;
    actual: number;
    delta: number;
    deltaPercent: number;
  }>;
}

export function DumbbellPlot({ comparison }: DumbbellPlotProps) {
  const metrics = ['assets', 'credit', 'dpk', 'equity', 'profit', 'npl', 'bopo', 'ldr', 'roa', 'car'];
  
  const formatMetricName = (metric: string) => {
    const names: Record<string, string> = {
      assets: 'ASET',
      credit: 'KREDIT',
      dpk: 'DPK',
      equity: 'MODAL',
      profit: 'LABA',
      npl: 'NPL',
      bopo: 'BOPO',
      ldr: 'LDR',
      roa: 'ROA',
      car: 'CAR'
    };
    return names[metric] || metric.toUpperCase();
  };

  const formatValue = (value: number, metric: string) => {
    const percentageMetrics = ['npl', 'bopo', 'ldr', 'roa', 'car'];
    if (percentageMetrics.includes(metric)) {
      return `${value.toFixed(2)}%`;
    }
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      notation: 'compact',
      maximumFractionDigits: 2
    }).format(value);
  };

  // Prepare data for dumbbell plot
  const data = metrics.map(metric => {
    const compData = comparison[metric];
    if (!compData) return null;
    
    return {
      metric: formatMetricName(metric),
      rawMetric: metric,
      matematika: compData.projected,
      aiPrediction: compData.actual,
      min: Math.min(compData.projected, compData.actual),
      max: Math.max(compData.projected, compData.actual),
      delta: compData.delta,
      deltaPercent: compData.deltaPercent
    };
  }).filter(Boolean);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload[0]) {
      const data = payload[0].payload;
      const isPositive = data.delta >= 0;
      
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-4">
          <p className="font-semibold text-foreground mb-2">{data.metric}</p>
          <p className="text-sm text-muted-foreground">
            Matematika: {formatValue(data.matematika, data.rawMetric)}
          </p>
          <p className="text-sm text-primary font-medium">
            AI Prediction: {formatValue(data.aiPrediction, data.rawMetric)}
          </p>
          <p className={`text-sm font-medium mt-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            Delta: {isPositive ? '+' : ''}{data.deltaPercent.toFixed(2)}%
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom shape for the dumbbell connector line
  const CustomLine = (props: any) => {
    const { x, y, payload } = props;
    if (!payload) return null;
    
    const isPositive = payload.delta >= 0;
    const color = isPositive ? 'hsl(142, 76%, 36%)' : 'hsl(0, 84%, 60%)';
    
    return (
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={y}
        stroke={color}
        strokeWidth={3}
      />
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Transparency - Dumbbell Plot</CardTitle>
        <CardDescription>Gap antara Matematika vs AI Prediction untuk semua komponen</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-muted-foreground"></div>
            <span className="text-muted-foreground">Matematika (Sum)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <span className="text-muted-foreground">AI Prediction</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={450}>
          <ComposedChart
            data={data}
            layout="vertical"
            margin={{ top: 20, right: 80, left: 100, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              type="number"
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <YAxis 
              type="category" 
              dataKey="metric"
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 600 }}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Connection lines between dots */}
            {data.map((entry, index) => {
              if (!entry) return null;
              const isPositive = entry.delta >= 0;
              const color = isPositive ? 'hsl(142, 76%, 36%)' : 'hsl(0, 84%, 60%)';
              
              return (
                <Line
                  key={`line-${index}`}
                  type="linear"
                  dataKey={() => [entry.matematika, entry.aiPrediction]}
                  stroke={color}
                  strokeWidth={2}
                  dot={false}
                />
              );
            })}
            
            {/* Matematika dots */}
            <Scatter
              name="Matematika"
              dataKey="matematika"
              fill="hsl(var(--muted-foreground))"
              shape="circle"
            />
            
            {/* AI Prediction dots */}
            <Scatter
              name="AI Prediction"
              dataKey="aiPrediction"
              fill="hsl(var(--primary))"
              shape="circle"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
