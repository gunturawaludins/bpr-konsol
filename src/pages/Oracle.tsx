import { useState } from 'react';
import { Upload, Sparkles, FileDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { ExcelParser, type ParsedExcelData } from '@/lib/excelParser';
import { HybridMatrixAlgo, type MergerProjection, type BPRFinancialData } from '@/lib/hybridMatrixAlgo';
import { PDFExporter } from '@/lib/pdfExport';
import NavLink from '@/components/NavLink';
import RadarHealthChart from '@/components/charts/RadarHealthChart';
import ProjectionLineChart from '@/components/charts/ProjectionLineChart';
import RatioGaugeChart from '@/components/charts/RatioGaugeChart';
import { OJKInsightPanel } from '@/components/OJKInsightPanel';
import { OJKInsightEngine } from '@/lib/ojkInsights';

export default function Oracle() {
  const [parsedData, setParsedData] = useState<ParsedExcelData | null>(null);
  const [projections, setProjections] = useState<{
    pessimistic: MergerProjection;
    realistic: MergerProjection;
    optimistic: MergerProjection;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const parser = new ExcelParser();
      const data = await parser.parseFile(file);
      setParsedData(data);

      // Run simulation
      const algo = new HybridMatrixAlgo();
      const result = algo.simulate(data.individualBPRs);
      setProjections(result);

      toast({
        title: 'Simulasi Berhasil',
        description: `Proyeksi merger untuk ${data.individualBPRs.length} BPR telah dihitung`,
      });
    } catch (error: any) {
      toast({
        title: 'Error Parsing File',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleExportPDF = () => {
    if (!parsedData || !projections) return;
    
    const exporter = new PDFExporter();
    exporter.exportOracleReport(parsedData.individualBPRs, projections);
    
    toast({
      title: 'Export Berhasil',
      description: 'Report PDF telah diunduh',
    });
  };

  // Calculate mathematical baseline for comparison
  const getMathematicalBaseline = (bprs: BPRFinancialData[]): BPRFinancialData => {
    const totalAssets = bprs.reduce((sum, bpr) => sum + bpr.assets, 0);
    
    const sumNominals = {
      assets: totalAssets,
      credit: bprs.reduce((sum, bpr) => sum + bpr.credit, 0),
      dpk: bprs.reduce((sum, bpr) => sum + bpr.dpk, 0),
      equity: bprs.reduce((sum, bpr) => sum + bpr.equity, 0),
      profit: bprs.reduce((sum, bpr) => sum + bpr.profit, 0),
    };

    const weightedAvg = (field: keyof BPRFinancialData) => {
      const sum = bprs.reduce((acc, bpr) => acc + (bpr[field] as number) * bpr.assets, 0);
      return totalAssets > 0 ? sum / totalAssets : 0;
    };

    return {
      name: 'Mathematical Baseline',
      assets: sumNominals.assets,
      credit: sumNominals.credit,
      dpk: sumNominals.dpk,
      equity: sumNominals.equity,
      profit: sumNominals.profit,
      npl: weightedAvg('npl'),
      bopo: weightedAvg('bopo'),
      ldr: sumNominals.dpk > 0 ? (sumNominals.credit / sumNominals.dpk) * 100 : 0,
      roa: totalAssets > 0 ? (sumNominals.profit / totalAssets) * 100 : 0,
      car: weightedAvg('car'),
      cr: weightedAvg('cr'),
    };
  };

  // Generate OJK Insights for each scenario
  const ojkEngine = new OJKInsightEngine();
  const getInsightsForScenario = (projection: MergerProjection) => {
    if (!parsedData) return { insights: [], healthStatus: undefined };
    const baseline = getMathematicalBaseline(parsedData.individualBPRs);
    const insights = ojkEngine.generateInsights(baseline, projection);
    const healthStatus = ojkEngine.getHealthStatus(projection);
    return { insights, healthStatus };
  };

  const renderProjectionCard = (projection: MergerProjection, title: string, description: string) => {
    const { insights, healthStatus } = getInsightsForScenario(projection);
    
    return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-primary/5 p-4 rounded-lg hover:bg-primary/10 transition-colors">
                <p className="text-sm text-muted-foreground mb-1">Total Aset</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(projection.assets)}</p>
              </div>
              <div className="bg-success/5 p-4 rounded-lg hover:bg-success/10 transition-colors">
                <p className="text-sm text-muted-foreground mb-1">Laba Proyeksi</p>
                <p className="text-2xl font-bold text-success">{formatCurrency(projection.profit)}</p>
              </div>
            </div>

            <div className="border-t border-border pt-4 space-y-2">
              <div className="flex justify-between hover:bg-muted/50 p-2 rounded transition-colors">
                <span className="text-sm text-muted-foreground">Kredit</span>
                <span className="font-medium tabular-nums">{formatCurrency(projection.credit)}</span>
              </div>
              <div className="flex justify-between hover:bg-muted/50 p-2 rounded transition-colors">
                <span className="text-sm text-muted-foreground">DPK</span>
                <span className="font-medium tabular-nums">{formatCurrency(projection.dpk)}</span>
              </div>
              <div className="flex justify-between hover:bg-muted/50 p-2 rounded transition-colors">
                <span className="text-sm text-muted-foreground">Modal</span>
                <span className="font-medium tabular-nums">{formatCurrency(projection.equity)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gauge Charts for Ratios */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <RatioGaugeChart
          title="NPL"
          value={projection.npl}
          target={{ max: 5 }}
          label="Target < 5%"
        />
        <RatioGaugeChart
          title="LDR"
          value={projection.ldr}
          target={{ min: 78, max: 92, ideal: 85 }}
          label="Target 78-92%"
        />
        <RatioGaugeChart
          title="BOPO"
          value={projection.bopo}
          target={{ max: 80 }}
          label="Target < 80%"
        />
        <RatioGaugeChart
          title="ROA"
          value={projection.roa}
          target={{ min: 1.5, ideal: 3 }}
          label="Target > 1.5%"
        />
        <RatioGaugeChart
          title="CAR"
          value={projection.car}
          target={{ min: 12, ideal: 20 }}
          label="Target > 12%"
        />
      </div>
      
      {/* OJK Smart Insights */}
      <OJKInsightPanel insights={insights} healthStatus={healthStatus} />
    </div>
  );
  };

  return (
    <div className="min-h-screen bg-background">
      <NavLink />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-2">
            <Sparkles className="w-10 h-10 text-primary" />
            🔮 Oracle Mode
          </h1>
          <p className="text-muted-foreground text-lg">Simulasi Proyeksi Merger untuk Perencanaan Strategis</p>
        </div>

        {/* Upload Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Upload Data BPR yang Akan Merger</CardTitle>
            <CardDescription>
              File Excel berisi data keuangan BPR individual (tidak perlu data hasil merger)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                Format Excel harus berisi:
              </p>
              <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                <li>• Section "BPR Sebelum Penggabungan" dengan data 2+ BPR</li>
                <li>• Kolom: Modal Disetor, Total Aset, KYD, DPK, L/R, KPMM, NPF/NPL, ROA, BOPO, FDR/LDR</li>
                <li>• Sistem akan otomatis menghitung proyeksi merger</li>
              </ul>
              <a 
                href="/sample-data.xlsx" 
                download 
                className="text-xs text-primary hover:underline mt-2 inline-block"
              >
                Download contoh format Excel →
              </a>
            </div>
            <label htmlFor="file-upload-oracle" className="cursor-pointer">
              <div className="border-2 border-dashed border-border rounded-lg p-12 text-center hover:border-primary transition-colors">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  {isLoading ? 'Processing...' : 'Click to upload atau drag & drop'}
                </p>
                <p className="text-xs text-muted-foreground">Excel (.xlsx, .xls)</p>
              </div>
              <input
                id="file-upload-oracle"
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isLoading}
              />
            </label>
          </CardContent>
        </Card>

        {/* Loading Animation */}
        {isLoading && (
          <Card className="mb-8">
            <CardContent className="py-8">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <div className="text-center space-y-1">
                  <p className="text-sm font-medium">Menghitung Agregat...</p>
                  <p className="text-xs text-muted-foreground">Menerapkan Pola AI...</p>
                  <p className="text-xs text-muted-foreground">Finalisasi Akuntansi...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {parsedData && projections && (
          <>
            {/* BPR Info */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>BPR yang Akan Digabung</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {parsedData.individualBPRs.map((bpr, idx) => (
                    <div key={idx} className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md">
                      <p className="font-medium">{bpr.name}</p>
                      <p className="text-xs opacity-80">{formatCurrency(bpr.assets)}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Projection Tabs */}
            <Tabs defaultValue="realistic" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pessimistic">Matematis Murni</TabsTrigger>
                <TabsTrigger value="realistic">AI Projection</TabsTrigger>
                <TabsTrigger value="optimistic">Target</TabsTrigger>
              </TabsList>

              <TabsContent value="pessimistic">
                {renderProjectionCard(
                  projections.pessimistic,
                  'Skenario Pesimis',
                  'Proyeksi matematis murni tanpa koreksi ML'
                )}
              </TabsContent>

              <TabsContent value="realistic">
                {renderProjectionCard(
                  projections.realistic,
                  'Skenario Realistis (Rekomendasi)',
                  'Proyeksi dengan koreksi Machine Learning dan accounting interlock'
                )}
              </TabsContent>

              <TabsContent value="optimistic">
                {renderProjectionCard(
                  projections.optimistic,
                  'Skenario Optimis',
                  'Proyeksi AI + 5% pertumbuhan'
                )}
              </TabsContent>
            </Tabs>

            {/* Charts */}
            <div className="grid gap-6 mb-8">
              <ProjectionLineChart projections={projections} />
              <RadarHealthChart projections={projections} />
            </div>

            {/* Export */}
            <div className="mt-8 flex justify-center">
              <Button 
                size="lg" 
                className="gap-2 hover:scale-105 transition-transform shadow-lg" 
                onClick={handleExportPDF}
              >
                <FileDown className="w-5 h-5" />
                Export Report PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
