import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BPRFinancialData } from "@/lib/hybridMatrixAlgo";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface AuditComparisonTableProps {
  individualBPRs: BPRFinancialData[];
  mathematicalSum: BPRFinancialData;
  actualResult: BPRFinancialData;
}

export function AuditComparisonTable({ 
  individualBPRs, 
  mathematicalSum, 
  actualResult 
}: AuditComparisonTableProps) {
  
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

  // Calculate variance
  const calculateVariance = (actual: number, math: number) => {
    return actual - math;
  };

  const calculateVariancePercent = (actual: number, math: number) => {
    if (math === 0) return 0;
    return ((actual - math) / math) * 100;
  };

  const renderVarianceCell = (actual: number, math: number, isRatio: boolean = false, lowerIsBetter: boolean = false) => {
    const variance = calculateVariance(actual, math);
    const variancePercent = calculateVariancePercent(actual, math);
    
    if (Math.abs(variancePercent) < 0.1) {
      return (
        <TableCell className="text-center">
          <div className="flex items-center justify-center gap-1 text-muted-foreground">
            <Minus className="w-3 h-3" />
            <span className="text-sm">~0</span>
          </div>
        </TableCell>
      );
    }

    // Determine if this is good or bad
    const isPositiveVariance = variance > 0;
    const isGood = lowerIsBetter ? !isPositiveVariance : isPositiveVariance;
    
    const colorClass = isGood ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500';
    const bgClass = isGood ? 'bg-green-50 dark:bg-green-950' : 'bg-red-50 dark:bg-red-950';
    const Icon = isPositiveVariance ? TrendingUp : TrendingDown;

    return (
      <TableCell className={`text-center ${bgClass}`}>
        <div className={`flex items-center justify-center gap-1 font-medium ${colorClass}`}>
          <Icon className="w-3 h-3" />
          <span className="text-sm">
            {isPositiveVariance ? '+' : ''}
            {isRatio ? variance.toFixed(2) : formatCurrency(variance)}
          </span>
          <span className="text-xs opacity-75">
            ({variancePercent > 0 ? '+' : ''}{variancePercent.toFixed(1)}%)
          </span>
        </div>
      </TableCell>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>📊 Tabel Perbandingan Detail: Sebelum vs Sesudah Konsolidasi</CardTitle>
        <CardDescription>
          Membandingkan BPR individual sebelum konsolidasi dengan hasil konsolidasi aktual
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-bold">NAMA BPR</TableHead>
                <TableHead className="text-right font-bold">ASET</TableHead>
                <TableHead className="text-right font-bold">MODAL</TableHead>
                <TableHead className="text-right font-bold">KYD</TableHead>
                <TableHead className="text-right font-bold">DPK</TableHead>
                <TableHead className="text-right font-bold">LABA</TableHead>
                <TableHead className="text-center font-bold">KPMM</TableHead>
                <TableHead className="text-center font-bold">NPL</TableHead>
                <TableHead className="text-center font-bold">ROA</TableHead>
                <TableHead className="text-center font-bold">BOPO</TableHead>
                <TableHead className="text-center font-bold">LDR</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Individual BPRs - BEFORE CONSOLIDATION */}
              {individualBPRs.map((bpr, index) => (
                <TableRow key={index} className="bg-chart-1/5 hover:bg-chart-1/10">
                  <TableCell className="font-medium">
                    <span className="text-xs text-muted-foreground block">SEBELUM KONSOLIDASI</span>
                    {bpr.name}
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(bpr.assets)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(bpr.equity)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(bpr.credit)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(bpr.dpk)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(bpr.profit)}</TableCell>
                  <TableCell className="text-center">{formatPercent(bpr.car)}</TableCell>
                  <TableCell className="text-center">{formatPercent(bpr.npl)}</TableCell>
                  <TableCell className="text-center">{formatPercent(bpr.roa)}</TableCell>
                  <TableCell className="text-center">{formatPercent(bpr.bopo)}</TableCell>
                  <TableCell className="text-center">{formatPercent(bpr.ldr)}</TableCell>
                </TableRow>
              ))}

              {/* Mathematical Sum Row - Hidden/Minimized */}
              <TableRow className="bg-primary/5 font-semibold border-t-2 border-primary/30">
                <TableCell>
                  <span className="text-xs text-muted-foreground block">PROYEKSI MATEMATIS</span>
                  Total Kalkulasi (Sum Individual BPRs)
                </TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(mathematicalSum.assets)}</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(mathematicalSum.equity)}</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(mathematicalSum.credit)}</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(mathematicalSum.dpk)}</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(mathematicalSum.profit)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(mathematicalSum.car)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(mathematicalSum.npl)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(mathematicalSum.roa)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(mathematicalSum.bopo)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(mathematicalSum.ldr)}</TableCell>
              </TableRow>

              {/* Actual Result Row - AFTER CONSOLIDATION */}
              <TableRow className="bg-destructive/10 font-bold border-t-2 border-destructive">
                <TableCell>
                  <span className="text-xs text-muted-foreground block">SESUDAH KONSOLIDASI</span>
                  Hasil Konsolidasi (Data Aktual)
                </TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(actualResult.assets)}</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(actualResult.equity)}</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(actualResult.credit)}</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(actualResult.dpk)}</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(actualResult.profit)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(actualResult.car)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(actualResult.npl)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(actualResult.roa)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(actualResult.bopo)}</TableCell>
                <TableCell className="text-center font-bold">{formatPercent(actualResult.ldr)}</TableCell>
              </TableRow>

              {/* Variance Row */}
              <TableRow className="bg-accent/30 font-bold border-t-4 border-accent">
                <TableCell>
                  <span className="text-xs text-muted-foreground block">ANALISIS SELISIH</span>
                  Δ Variansi (Aktual vs Proyeksi)
                </TableCell>
                {renderVarianceCell(actualResult.assets, mathematicalSum.assets)}
                {renderVarianceCell(actualResult.equity, mathematicalSum.equity)}
                {renderVarianceCell(actualResult.credit, mathematicalSum.credit)}
                {renderVarianceCell(actualResult.dpk, mathematicalSum.dpk)}
                {renderVarianceCell(actualResult.profit, mathematicalSum.profit)}
                {renderVarianceCell(actualResult.car, mathematicalSum.car, true)}
                {renderVarianceCell(actualResult.npl, mathematicalSum.npl, true, true)}
                {renderVarianceCell(actualResult.roa, mathematicalSum.roa, true)}
                {renderVarianceCell(actualResult.bopo, mathematicalSum.bopo, true, true)}
                {renderVarianceCell(actualResult.ldr, mathematicalSum.ldr, true)}
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
