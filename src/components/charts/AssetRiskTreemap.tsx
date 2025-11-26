import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Treemap, ResponsiveContainer, Tooltip } from 'recharts';
import { BPRFinancialData } from "@/lib/hybridMatrixAlgo";

interface AssetRiskTreemapProps {
  bprList: BPRFinancialData[];
}

export function AssetRiskTreemap({ bprList }: AssetRiskTreemapProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value);
  };

  // Transform data for treemap
  const data = bprList.map(bpr => ({
    name: bpr.name,
    size: bpr.assets,
    npl: bpr.npl,
    fill: getNPLColor(bpr.npl)
  }));

  function getNPLColor(npl: number): string {
    if (npl < 3) return 'hsl(142, 76%, 36%)'; // Emerald green - very healthy
    if (npl < 5) return 'hsl(142, 69%, 48%)'; // Green - healthy
    if (npl < 8) return 'hsl(38, 92%, 50%)'; // Amber - warning
    return 'hsl(0, 84%, 60%)'; // Rose red - risky
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload[0]) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-4">
          <p className="font-semibold text-foreground mb-2">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            Asset: {formatCurrency(data.size)}
          </p>
          <p className={`text-sm font-medium ${data.npl < 5 ? 'text-green-600' : 'text-red-600'}`}>
            NPL: {data.npl.toFixed(2)}%
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {data.npl < 3 ? 'Sangat Sehat' : data.npl < 5 ? 'Sehat' : data.npl < 8 ? 'Perlu Perhatian' : 'Berisiko Tinggi'}
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomContent = (props: any) => {
    const { x, y, width, height, name, size, npl, root, depth, index } = props;
    
    // Get the actual data from the root or props
    const actualNpl = npl !== undefined ? npl : (props.npl !== undefined ? props.npl : 0);
    const actualName = name || (props.name || 'Unknown');
    
    // Only show label if area is large enough
    const showLabel = width > 80 && height > 50;
    const showNPL = width > 60 && height > 40;
    
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          style={{
            fill: props.fill,
            stroke: 'hsl(var(--background))',
            strokeWidth: 2,
            opacity: 0.9,
          }}
        />
        {showLabel && (
          <>
            <text
              x={x + width / 2}
              y={y + height / 2 - 10}
              textAnchor="middle"
              fill="white"
              fontSize={12}
              fontWeight="600"
            >
              {actualName.length > 15 ? actualName.substring(0, 15) + '...' : actualName}
            </text>
            {showNPL && actualNpl !== undefined && (
              <text
                x={x + width / 2}
                y={y + height / 2 + 10}
                textAnchor="middle"
                fill="white"
                fontSize={11}
                opacity={0.9}
              >
                NPL: {actualNpl.toFixed(1)}%
              </text>
            )}
          </>
        )}
      </g>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asset & Risk Heatmap</CardTitle>
        <CardDescription>Ukuran box = Total aset, Warna = Tingkat NPL</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(142, 76%, 36%)' }}></div>
            <span className="text-muted-foreground">NPL {'<'} 3%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(142, 69%, 48%)' }}></div>
            <span className="text-muted-foreground">3-5%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(38, 92%, 50%)' }}></div>
            <span className="text-muted-foreground">5-8%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(0, 84%, 60%)' }}></div>
            <span className="text-muted-foreground">NPL {'>'} 8%</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <Treemap
            data={data}
            dataKey="size"
            aspectRatio={4 / 3}
            stroke="hsl(var(--background))"
            content={<CustomContent />}
          >
            <Tooltip content={<CustomTooltip />} />
          </Treemap>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
