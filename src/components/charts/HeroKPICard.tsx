import { Card, CardContent } from "@/components/ui/card";
import { ArrowUp, ArrowDown, TrendingUp } from "lucide-react";

interface HeroKPICardProps {
  title: string;
  value: string;
  previousValue: string;
  delta: number;
  deltaPercent: number;
  variant: 'default' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
}

export function HeroKPICard({ 
  title, 
  value, 
  previousValue, 
  delta, 
  deltaPercent, 
  variant,
  icon 
}: HeroKPICardProps) {
  const isPositive = delta >= 0;
  const isImprovement = variant === 'success' || (variant === 'default' && isPositive);

  const variantStyles = {
    default: 'border-border',
    success: 'border-green-500/50 bg-green-500/5',
    warning: 'border-amber-500/50 bg-amber-500/5',
    danger: 'border-red-500/50 bg-red-500/5'
  };

  const deltaColor = isImprovement ? 'text-green-600' : 'text-red-600';
  const bgDeltaColor = isImprovement ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30';

  return (
    <Card className={`${variantStyles[variant]} transition-all hover:shadow-lg`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-2">{title}</p>
            <p className="text-3xl font-bold text-foreground mb-1">{value}</p>
            <p className="text-xs text-muted-foreground mb-3">
              Sebelumnya: {previousValue}
            </p>
            
            <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full ${bgDeltaColor} ${deltaColor} text-sm font-semibold`}>
              {isPositive ? (
                <ArrowUp className="w-4 h-4" />
              ) : (
                <ArrowDown className="w-4 h-4" />
              )}
              <span>{Math.abs(deltaPercent).toFixed(2)}%</span>
            </div>
          </div>
          
          {icon && (
            <div className="flex-shrink-0 ml-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                {icon}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
