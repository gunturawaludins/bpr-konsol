import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, TrendingDown, TrendingUp, Info, CheckCircle } from 'lucide-react';
import type { OJKInsight } from '@/lib/ojkInsights';

interface OJKInsightPanelProps {
  insights: OJKInsight[];
  healthStatus?: {
    status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
    score: number;
    label: string;
    tksScores?: Array<{
      category: string;
      score: number;
      maxScore: number;
      rating: string;
    }>;
  };
}

export function OJKInsightPanel({ insights, healthStatus }: OJKInsightPanelProps) {
  const getSeverityConfig = (severity: OJKInsight['severity']) => {
    switch (severity) {
      case 'critical':
        return {
          icon: AlertCircle,
          variant: 'destructive' as const,
          badgeVariant: 'destructive' as const,
          className: 'border-destructive/50 bg-destructive/5',
        };
      case 'warning':
        return {
          icon: AlertCircle,
          variant: 'default' as const,
          badgeVariant: 'secondary' as const,
          className: 'border-yellow-500/50 bg-yellow-500/5',
        };
      case 'positive':
        return {
          icon: CheckCircle,
          variant: 'default' as const,
          badgeVariant: 'default' as const,
          className: 'border-green-500/50 bg-green-500/5',
        };
      default:
        return {
          icon: Info,
          variant: 'default' as const,
          badgeVariant: 'outline' as const,
          className: 'border-blue-500/50 bg-blue-500/5',
        };
    }
  };

  const getHealthBadgeVariant = (status: string) => {
    switch (status) {
      case 'excellent':
      case 'good':
        return 'default';
      case 'fair':
        return 'secondary';
      case 'poor':
        return 'outline';
      case 'critical':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'excellent':
        return 'text-green-600';
      case 'good':
        return 'text-green-500';
      case 'fair':
        return 'text-yellow-500';
      case 'poor':
        return 'text-orange-500';
      case 'critical':
        return 'text-red-500';
      default:
        return 'text-muted-foreground';
    }
  };

  if (!insights || insights.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Smart Insights
          </CardTitle>
          <CardDescription>
            Analisis Tingkat Kesehatan Keuangan BPR
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Tidak ada insight signifikan yang ditemukan. Kondisi keuangan relatif stabil.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Smart Insights
            </CardTitle>
            <CardDescription>
              Analisis Tingkat Kesehatan Keuangan BPR
            </CardDescription>
          </div>
          {healthStatus && (
            <div className="text-right">
              <div className="text-sm text-muted-foreground mb-1">Status Kesehatan TKS</div>
              <Badge variant={getHealthBadgeVariant(healthStatus.status)} className="text-lg">
                {healthStatus.label}
              </Badge>
              <div className={`text-2xl font-bold mt-1 ${getHealthColor(healthStatus.status)}`}>
                {healthStatus.score}/100
              </div>
              
              {healthStatus.tksScores && healthStatus.tksScores.length > 0 && (
                <div className="mt-4 space-y-2 text-left">
                  {healthStatus.tksScores.map((tks, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-t pt-2">
                      <span className="font-medium">{tks.category}:</span>
                      <span className={`font-bold ${
                        (tks.score / tks.maxScore) >= 0.85 ? 'text-green-600' :
                        (tks.score / tks.maxScore) >= 0.70 ? 'text-blue-600' :
                        (tks.score / tks.maxScore) >= 0.55 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {tks.score}/{tks.maxScore}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Group insights by category */}
        {['Profil Risiko - Likuiditas', 'Profil Risiko - Kredit', 'Permodalan', 'Rentabilitas'].map((category) => {
          const categoryInsights = insights.filter(i => i.category === category);
          if (categoryInsights.length === 0) return null;

          const getCategoryIcon = (cat: string) => {
            switch (cat) {
              case 'Profil Risiko - Likuiditas': return '💧';
              case 'Profil Risiko - Kredit': return '⚠️';
              case 'Permodalan': return '🏦';
              case 'Rentabilitas': return '📈';
              default: return '📊';
            }
          };

          return (
            <div key={category} className="space-y-3">
              <h4 className="font-bold text-sm text-muted-foreground flex items-center gap-2 border-b pb-1">
                {getCategoryIcon(category)} {category}
              </h4>
              {categoryInsights.map((insight, index) => {
                const config = getSeverityConfig(insight.severity);
                const Icon = config.icon;
                const isPositive = insight.severity === 'positive';
                const TrendIcon = insight.delta > 0 ? TrendingUp : TrendingDown;

                return (
                  <Alert key={index} variant={config.variant} className={config.className}>
                    <Icon className="h-4 w-4" />
                    <AlertTitle className="flex items-center justify-between">
                      <span>{insight.title}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant={config.badgeVariant}>{insight.metric}</Badge>
                        <span className={`flex items-center gap-1 text-sm font-normal ${
                          isPositive ? 'text-green-600' : 
                          insight.severity === 'critical' ? 'text-red-600' : 
                          insight.severity === 'warning' ? 'text-yellow-600' : 
                          'text-blue-600'
                        }`}>
                          <TrendIcon className="h-3 w-3" />
                          {insight.delta > 0 ? '+' : ''}{insight.delta.toFixed(2)}
                          {['NPL', 'BOPO', 'LDR', 'ROA', 'CAR', 'KPMM/CAR', 'CR'].includes(insight.metric) ? '%' : ''}
                        </span>
                      </div>
                    </AlertTitle>
                    <AlertDescription className="mt-2">
                      {insight.message}
                    </AlertDescription>
                  </Alert>
                );
              })}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
