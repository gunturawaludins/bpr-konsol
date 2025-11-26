import { Card } from "@/components/ui/card";
import { BPRFinancialData } from "@/lib/hybridMatrixAlgo";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface BeforeAfterSplitDashboardProps {
  bprs: BPRFinancialData[];
  consolidated: BPRFinancialData;
}

export const BeforeAfterSplitDashboard = ({ bprs, consolidated }: BeforeAfterSplitDashboardProps) => {
  const formatCurrency = (value: number) => {
    if (value >= 1e9) return `${(value / 1e9).toFixed(1)}M`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}Jt`;
    return value.toLocaleString('id-ID');
  };

  // Bar chart data for before
  const beforeData = bprs.map((bpr, idx) => ({
    name: bpr.name || `BPR ${idx + 1}`,
    assets: bpr.assets,
    credits: bpr.credit,
    dpk: bpr.dpk,
  }));

  // After data
  const afterData = [{
    name: 'Consolidated',
    assets: consolidated.assets,
    credits: consolidated.credit,
    dpk: consolidated.dpk,
  }];

  // Radar data for ratios
  const beforeRadarData = [
    { metric: 'NPL', value: bprs.reduce((sum, b) => sum + b.npl, 0) / bprs.length },
    { metric: 'LDR', value: bprs.reduce((sum, b) => sum + b.ldr, 0) / bprs.length },
    { metric: 'BOPO', value: bprs.reduce((sum, b) => sum + b.bopo, 0) / bprs.length },
    { metric: 'ROA', value: bprs.reduce((sum, b) => sum + b.roa, 0) / bprs.length },
    { metric: 'CAR', value: bprs.reduce((sum, b) => sum + b.car, 0) / bprs.length },
  ];

  const afterRadarData = [
    { metric: 'NPL', value: consolidated.npl },
    { metric: 'LDR', value: consolidated.ldr },
    { metric: 'BOPO', value: consolidated.bopo },
    { metric: 'ROA', value: consolidated.roa },
    { metric: 'CAR', value: consolidated.car },
  ];

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-6 text-center">Perbandingan Sebelum vs Sesudah Konsolidasi</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* BEFORE SECTION */}
        <div className="space-y-4">
          <div className="bg-chart-1/10 p-4 rounded-lg border-2 border-chart-1">
            <h4 className="text-lg font-semibold mb-4 text-center">SEBELUM KONSOLIDASI</h4>
            
            {/* Nominal Metrics */}
            <div className="mb-6">
              <p className="text-sm font-medium mb-2">Metrik Nominal (Individual BPRs)</p>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={beforeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--foreground))" angle={-45} textAnchor="end" height={80} />
                    <YAxis tickFormatter={formatCurrency} stroke="hsl(var(--foreground))" />
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                    />
                    <Legend />
                    <Bar dataKey="assets" fill="hsl(var(--chart-1))" name="Total Aset" />
                    <Bar dataKey="credits" fill="hsl(var(--chart-2))" name="Total Kredit" />
                    <Bar dataKey="dpk" fill="hsl(var(--chart-3))" name="Total DPK" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Ratio Metrics */}
            <div>
              <p className="text-sm font-medium mb-2">Rata-rata Rasio TKS</p>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={beforeRadarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="metric" stroke="hsl(var(--foreground))" />
                    <PolarRadiusAxis stroke="hsl(var(--muted-foreground))" />
                    <Radar name="Before" dataKey="value" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.6} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* AFTER SECTION */}
        <div className="space-y-4">
          <div className="bg-destructive/10 p-4 rounded-lg border-2 border-destructive">
            <h4 className="text-lg font-semibold mb-4 text-center">SESUDAH KONSOLIDASI</h4>
            
            {/* Nominal Metrics */}
            <div className="mb-6">
              <p className="text-sm font-medium mb-2">Metrik Nominal (Hasil Konsolidasi)</p>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={afterData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--foreground))" />
                    <YAxis tickFormatter={formatCurrency} stroke="hsl(var(--foreground))" />
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                    />
                    <Legend />
                    <Bar dataKey="assets" fill="hsl(var(--chart-1))" name="Total Aset" />
                    <Bar dataKey="credits" fill="hsl(var(--chart-2))" name="Total Kredit" />
                    <Bar dataKey="dpk" fill="hsl(var(--chart-3))" name="Total DPK" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Ratio Metrics */}
            <div>
              <p className="text-sm font-medium mb-2">Rasio TKS Hasil Konsolidasi</p>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={afterRadarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="metric" stroke="hsl(var(--foreground))" />
                    <PolarRadiusAxis stroke="hsl(var(--muted-foreground))" />
                    <Radar name="After" dataKey="value" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.6} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
