import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown } from 'lucide-react';
import type { BPRFinancialData } from '@/lib/hybridMatrixAlgo';

interface TKSComparisonCardProps {
  before: BPRFinancialData;
  after: BPRFinancialData;
}

export function TKSComparisonCard({ before, after }: TKSComparisonCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => `${value.toFixed(2)}%`;

  const renderMetricComparison = (
    label: string,
    category: string,
    beforeValue: number,
    afterValue: number,
    isPercent: boolean = true,
    lowerIsBetter: boolean = false
  ) => {
    const delta = afterValue - beforeValue;
    const isPositive = lowerIsBetter ? delta < 0 : delta > 0;
    const Icon = delta > 0 ? ArrowUpRight : ArrowDownRight;
    
    const getCategoryColor = (cat: string) => {
      switch (cat) {
        case 'Likuiditas': return 'text-blue-600 bg-blue-50 border-blue-200';
        case 'Kredit': return 'text-purple-600 bg-purple-50 border-purple-200';
        case 'Permodalan': return 'text-green-600 bg-green-50 border-green-200';
        case 'Rentabilitas': return 'text-amber-600 bg-amber-50 border-amber-200';
        default: return 'text-gray-600 bg-gray-50 border-gray-200';
      }
    };

    return (
      <div className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-card">
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-foreground">{label}</span>
          <Badge variant="outline" className={getCategoryColor(category)}>
            {category}
          </Badge>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Sebelum</p>
            <p className="text-lg font-bold text-foreground">
              {isPercent ? formatPercent(beforeValue) : formatCurrency(beforeValue)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Sesudah</p>
            <p className="text-lg font-bold text-foreground">
              {isPercent ? formatPercent(afterValue) : formatCurrency(afterValue)}
            </p>
          </div>
        </div>

        <div className={`flex items-center gap-2 p-2 rounded-md ${
          isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          <Icon className="h-4 w-4" />
          <span className="text-sm font-semibold">
            {delta > 0 ? '+' : ''}{isPercent ? formatPercent(delta) : formatCurrency(delta)}
          </span>
          {isPositive ? (
            <TrendingUp className="h-4 w-4 ml-auto" />
          ) : (
            <TrendingDown className="h-4 w-4 ml-auto" />
          )}
        </div>
      </div>
    );
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b">
        <CardTitle className="text-2xl flex items-center gap-2">
          📊 Perbandingan TKS: Sebelum vs Sesudah Konsolidasi
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          Analisis Tingkat Kesehatan BPR
        </p>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Profil Risiko - Likuiditas */}
          <div>
            <h3 className="text-lg font-bold text-blue-700 mb-4 flex items-center gap-2 border-b pb-2">
              💧 Profil Risiko - Likuiditas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderMetricComparison('LDR (Loan to Deposit Ratio)', 'Likuiditas', before.ldr, after.ldr)}
              {renderMetricComparison('CR (Cash Ratio)', 'Likuiditas', before.cr, after.cr)}
            </div>
          </div>

          {/* Profil Risiko - Kredit */}
          <div>
            <h3 className="text-lg font-bold text-purple-700 mb-4 flex items-center gap-2 border-b pb-2">
              ⚠️ Profil Risiko - Kredit
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderMetricComparison('NPL (Non Performing Loan)', 'Kredit', before.npl, after.npl, true, true)}
            </div>
          </div>

          {/* Permodalan */}
          <div>
            <h3 className="text-lg font-bold text-green-700 mb-4 flex items-center gap-2 border-b pb-2">
              🏦 Permodalan
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderMetricComparison('KPMM/CAR', 'Permodalan', before.car, after.car)}
            </div>
          </div>

          {/* Rentabilitas */}
          <div>
            <h3 className="text-lg font-bold text-amber-700 mb-4 flex items-center gap-2 border-b pb-2">
              📈 Rentabilitas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderMetricComparison('ROA (Return on Assets)', 'Rentabilitas', before.roa, after.roa)}
              {renderMetricComparison('BOPO (Efisiensi Operasional)', 'Rentabilitas', before.bopo, after.bopo, true, true)}
            </div>
          </div>

          {/* Summary Metrics */}
          <div>
            <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2 border-b pb-2">
              💼 Ringkasan Finansial
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderMetricComparison('Total Aset', 'Rentabilitas', before.assets, after.assets, false)}
              {renderMetricComparison('Laba Rugi', 'Rentabilitas', before.profit, after.profit, false)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
