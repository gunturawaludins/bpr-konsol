import { useState } from 'react';
import { Upload, FileDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AuditParser, type AuditData } from '@/lib/auditParser';
import { PDFExporter } from '@/lib/pdfExport';
import NavLink from '@/components/NavLink';
import { HeroKPICard } from '@/components/charts/HeroKPICard';
import { AssetRiskTreemap } from "@/components/charts/AssetRiskTreemap";
import { StackedComparisonChart } from "@/components/charts/StackedComparisonChart";
import { LollipopComparisonChart } from "@/components/charts/LollipopComparisonChart";
import { DivergingBarChart } from "@/components/charts/DivergingBarChart";
import { BeforeAfterSplitDashboard } from "@/components/charts/BeforeAfterSplitDashboard";
import { FundingStructureChart } from '@/components/charts/FundingStructureChart';
import { DumbbellPlot } from '@/components/charts/DumbbellPlot';
import { AuditComparisonTable } from '@/components/charts/AuditComparisonTable';
import { OJKInsightPanel } from '@/components/OJKInsightPanel';
import { OJKInsightEngine } from '@/lib/ojkInsights';
import { TKSComparisonCard } from '@/components/charts/TKSComparisonCard';

export default function Detective() {
  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const parser = new AuditParser();
      const data = await parser.parseFile(file);
      
      setAuditData(data);

      toast({
        title: 'Audit Berhasil',
        description: `Terdeteksi ${data.individualBPRs.length} BPR individual. Menampilkan perbandingan Math vs Realisasi.`,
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

  const handleExportPDF = () => {
    if (!auditData) return;
    
    const exporter = new PDFExporter();
    exporter.exportDetectiveReport(
      auditData.individualBPRs,
      auditData.actualResult,
      {
        mathematical: auditData.mathematicalSum,
        actual: auditData.actualResult,
      }
    );
    
    toast({
      title: 'Export Berhasil',
      description: 'Report PDF telah diunduh',
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  // Generate OJK Insights
  const ojkEngine = new OJKInsightEngine();
  const insights = auditData 
    ? ojkEngine.generateInsights(auditData.mathematicalSum, auditData.actualResult)
    : [];
  const healthStatus = auditData 
    ? ojkEngine.getHealthStatus(auditData.actualResult)
    : undefined;

  // Calculate comparison for DumbbellPlot
  const getComparison = () => {
    if (!auditData) return {};
    
    const { mathematicalSum, actualResult } = auditData;
    
    const metrics = ['assets', 'credit', 'dpk', 'equity', 'profit', 'npl', 'bopo', 'ldr', 'roa', 'car'] as const;
    const comparison: Record<string, any> = {};
    
    metrics.forEach(metric => {
      const projected = mathematicalSum[metric];
      const actual = actualResult[metric];
      const delta = actual - projected;
      const deltaPercent = projected !== 0 ? (delta / projected) * 100 : 0;
      
      comparison[metric] = { projected, actual, delta, deltaPercent };
    });
    
    return comparison;
  };

  return (
    <div className="min-h-screen bg-background">
      <NavLink />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">🔍 Detective Mode</h1>
          <p className="text-muted-foreground text-lg">Perbandingan hasil merger situasi sebelum dan sesudah konsolidasi</p>
        </div>

        {/* Upload Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Upload Data Merger Historis</CardTitle>
            <CardDescription>
              File Excel harus berisi data BPR individual dan hasil merger (baris dengan kata "Sesudah" atau "Setelah")
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                Format Excel harus berisi:
              </p>
              <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                <li>• Data BPR individual (sebelum merger)</li>
                <li>• Baris "Sesudah" atau "Setelah" dengan data hasil merger</li>
                <li>• Kolom: Modal Disetor, Total Aset, KYD, DPK, L/R, KPMM, NPF/NPL, ROA, BOPO, FDR/LDR</li>
              </ul>
              <a 
                href="/sample-data.xlsx" 
                download 
                className="text-xs text-primary hover:underline mt-2 inline-block"
              >
                Download contoh format Excel →
              </a>
            </div>
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="border-2 border-dashed border-border rounded-lg p-12 text-center hover:border-primary transition-colors">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  {isLoading ? 'Processing...' : 'Click to upload atau drag & drop'}
                </p>
                <p className="text-xs text-muted-foreground">Excel (.xlsx, .xls)</p>
              </div>
              <input
                id="file-upload"
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isLoading}
              />
            </label>
          </CardContent>
        </Card>

        {/* Results */}
        {auditData && (
          <>
            {/* TKS Comparison - Highlight Perbandingan Sebelum vs Sesudah */}
            <div className="mb-8">
              <TKSComparisonCard before={auditData.mathematicalSum} after={auditData.actualResult} />
            </div>

            {/* Executive Summary */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">📊 Executive Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <HeroKPICard
                title="Selisih Aset"
                value={formatCurrency(auditData.actualResult.assets - auditData.mathematicalSum.assets)}
                previousValue={formatCurrency(auditData.mathematicalSum.assets)}
                delta={auditData.actualResult.assets - auditData.mathematicalSum.assets}
                deltaPercent={auditData.mathematicalSum.assets !== 0 
                  ? ((auditData.actualResult.assets - auditData.mathematicalSum.assets) / auditData.mathematicalSum.assets) * 100 
                  : 0}
                variant={auditData.actualResult.assets >= auditData.mathematicalSum.assets ? "success" : "danger"}
                icon="📊"
              />
              <HeroKPICard
                title="Selisih Laba"
                value={formatCurrency(auditData.actualResult.profit - auditData.mathematicalSum.profit)}
                previousValue={formatCurrency(auditData.mathematicalSum.profit)}
                delta={auditData.actualResult.profit - auditData.mathematicalSum.profit}
                deltaPercent={auditData.mathematicalSum.profit !== 0 
                  ? ((auditData.actualResult.profit - auditData.mathematicalSum.profit) / auditData.mathematicalSum.profit) * 100 
                  : 0}
                variant={auditData.actualResult.profit >= auditData.mathematicalSum.profit ? "success" : "danger"}
                icon="💰"
              />
              <HeroKPICard
                title="Perubahan NPL"
                value={formatPercent(auditData.actualResult.npl)}
                previousValue={formatPercent(auditData.mathematicalSum.npl)}
                delta={auditData.actualResult.npl - auditData.mathematicalSum.npl}
                deltaPercent={auditData.mathematicalSum.npl !== 0 
                  ? ((auditData.actualResult.npl - auditData.mathematicalSum.npl) / auditData.mathematicalSum.npl) * 100 
                  : 0}
                variant={auditData.actualResult.npl < auditData.mathematicalSum.npl ? "success" : "warning"}
                icon="⚠️"
              />
              <HeroKPICard
                title="Perubahan BOPO"
                value={formatPercent(auditData.actualResult.bopo)}
                previousValue={formatPercent(auditData.mathematicalSum.bopo)}
                delta={auditData.actualResult.bopo - auditData.mathematicalSum.bopo}
                deltaPercent={auditData.mathematicalSum.bopo !== 0 
                  ? ((auditData.actualResult.bopo - auditData.mathematicalSum.bopo) / auditData.mathematicalSum.bopo) * 100 
                  : 0}
                variant={auditData.actualResult.bopo < auditData.mathematicalSum.bopo ? "success" : "warning"}
                icon="📈"
              />
              </div>
            </div>

            {/* Smart Insights */}
            <div className="mb-8">
              <OJKInsightPanel insights={insights} healthStatus={healthStatus} />
            </div>

            {/* Visualisasi Perbandingan Sebelum vs Sesudah Konsolidasi */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">📊 Visualisasi Perbandingan Sebelum vs Sesudah Konsolidasi</h2>
              
              {/* Option 6: Before-After Split Dashboard */}
              <div className="mb-6">
                <BeforeAfterSplitDashboard 
                  bprs={auditData.individualBPRs}
                  consolidated={auditData.actualResult}
                />
              </div>

              {/* Option 2: Stacked Comparison Charts for Nominal Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <StackedComparisonChart 
                  bprs={auditData.individualBPRs}
                  consolidated={auditData.actualResult}
                  metric="assets"
                  title="Total Aset: Sebelum vs Sesudah"
                />
                <StackedComparisonChart 
                  bprs={auditData.individualBPRs}
                  consolidated={auditData.actualResult}
                  metric="credit"
                  title="Total Kredit: Sebelum vs Sesudah"
                />
                <StackedComparisonChart 
                  bprs={auditData.individualBPRs}
                  consolidated={auditData.actualResult}
                  metric="dpk"
                  title="Total DPK: Sebelum vs Sesudah"
                />
              </div>

            </div>

            {/* Analisis Komposisi BPR Individu */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">🏦 Analisis Komposisi BPR Individu</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AssetRiskTreemap bprList={auditData.individualBPRs} />
                <FundingStructureChart bprList={auditData.individualBPRs} />
              </div>
            </div>

            {/* Analisis Perubahan Rasio */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">📉 Analisis Perubahan Rasio</h2>
              <DumbbellPlot comparison={getComparison()} />
            </div>

            {/* Tabel Perbandingan Detail */}
            <div className="mb-8">
              <AuditComparisonTable
                individualBPRs={auditData.individualBPRs}
                mathematicalSum={auditData.mathematicalSum}
                actualResult={auditData.actualResult}
              />
            </div>

            {/* Export Button */}
            <div className="flex justify-end">
              <Button onClick={handleExportPDF} size="lg" variant="default">
                <FileDown className="mr-2 h-4 w-4" />
                Export Report PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
