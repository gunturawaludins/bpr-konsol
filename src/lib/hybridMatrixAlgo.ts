/**
 * Hybrid Matrix Delta-Ratio Algorithm with Accounting Interlock
 * Core analytical engine for BPR merger projections
 */

export interface BPRFinancialData {
  name: string;
  assets: number;
  credit: number;
  dpk: number;
  equity: number;
  profit: number;
  npl: number;
  bopo: number;
  ldr: number;
  roa: number;
  car: number;
  cr: number; // Cash Ratio
}

export interface MergerProjection extends BPRFinancialData {
  scenario: 'pessimistic' | 'realistic' | 'optimistic';
  correctionFactors?: Record<string, number>;
}

export class HybridMatrixAlgo {
  private mlCorrectionFactors: Record<string, number> = {
    assets: 0.98,
    credit: 0.97,
    dpk: 0.96,
    equity: 0.99,
    profit: 1.05,
    npl: 0.95,
    bopo: 0.92,
  };

  constructor(correctionFactors?: Record<string, number>) {
    if (correctionFactors) {
      this.mlCorrectionFactors = { ...this.mlCorrectionFactors, ...correctionFactors };
    }
  }

  /**
   * Mathematical aggregation (sum/weighted average)
   */
  private aggregate(bprList: BPRFinancialData[]): BPRFinancialData {
    const totalAssets = bprList.reduce((sum, bpr) => sum + bpr.assets, 0);
    
    return {
      name: 'Merged Entity',
      assets: bprList.reduce((sum, bpr) => sum + bpr.assets, 0),
      credit: bprList.reduce((sum, bpr) => sum + bpr.credit, 0),
      dpk: bprList.reduce((sum, bpr) => sum + bpr.dpk, 0),
      equity: bprList.reduce((sum, bpr) => sum + bpr.equity, 0),
      profit: bprList.reduce((sum, bpr) => sum + bpr.profit, 0),
      // Weighted averages for ratios
      npl: bprList.reduce((sum, bpr) => sum + (bpr.npl * bpr.assets / totalAssets), 0),
      bopo: bprList.reduce((sum, bpr) => sum + (bpr.bopo * bpr.assets / totalAssets), 0),
      ldr: bprList.reduce((sum, bpr) => sum + (bpr.ldr * bpr.assets / totalAssets), 0),
      roa: bprList.reduce((sum, bpr) => sum + (bpr.roa * bpr.assets / totalAssets), 0),
      car: bprList.reduce((sum, bpr) => sum + (bpr.car * bpr.assets / totalAssets), 0),
      cr: bprList.reduce((sum, bpr) => sum + (bpr.cr * bpr.assets / totalAssets), 0),
    };
  }

  /**
   * Apply ML correction factors
   */
  private applyMLCorrection(aggregated: BPRFinancialData): BPRFinancialData {
    return {
      ...aggregated,
      assets: aggregated.assets * this.mlCorrectionFactors.assets,
      credit: aggregated.credit * this.mlCorrectionFactors.credit,
      dpk: aggregated.dpk * this.mlCorrectionFactors.dpk,
      equity: aggregated.equity * this.mlCorrectionFactors.equity,
      profit: aggregated.profit * this.mlCorrectionFactors.profit,
      npl: aggregated.npl * this.mlCorrectionFactors.npl,
      bopo: aggregated.bopo * this.mlCorrectionFactors.bopo,
    };
  }

  /**
   * Accounting Interlock: Recalculate derived ratios
   */
  private accountingInterlock(data: BPRFinancialData): BPRFinancialData {
    return {
      ...data,
      // LDR = Credit / DPK
      ldr: data.dpk > 0 ? (data.credit / data.dpk) * 100 : 0,
      // ROA = Profit / Assets
      roa: data.assets > 0 ? (data.profit / data.assets) * 100 : 0,
      // CAR = Equity / Risk-Weighted Assets (simplified: Equity / Assets)
      car: data.assets > 0 ? (data.equity / data.assets) * 100 : 0,
    };
  }

  /**
   * Main simulation method
   */
  simulate(bprList: BPRFinancialData[]): {
    pessimistic: MergerProjection;
    realistic: MergerProjection;
    optimistic: MergerProjection;
    mathematicalSum: BPRFinancialData;
  } {
    // Validate inputs
    bprList.forEach(bpr => {
      Object.entries(bpr).forEach(([key, value]) => {
        if (key !== 'name' && (isNaN(value) || !isFinite(value))) {
          throw new Error(`Invalid value for ${key} in ${bpr.name}`);
        }
      });
    });

    // Pessimistic: Pure mathematical aggregation
    const pessimistic = this.accountingInterlock(this.aggregate(bprList));

    // Realistic: ML-corrected projection
    const aggregated = this.aggregate(bprList);
    const mlCorrected = this.applyMLCorrection(aggregated);
    const realistic = this.accountingInterlock(mlCorrected);

    // Optimistic: Realistic + 5% growth
    const optimistic = this.accountingInterlock({
      ...realistic,
      assets: realistic.assets * 1.05,
      credit: realistic.credit * 1.05,
      dpk: realistic.dpk * 1.05,
      profit: realistic.profit * 1.05,
    });

    return {
      pessimistic: { ...pessimistic, scenario: 'pessimistic' },
      realistic: { ...realistic, scenario: 'realistic', correctionFactors: this.mlCorrectionFactors },
      optimistic: { ...optimistic, scenario: 'optimistic' },
      mathematicalSum: pessimistic, // The pure mathematical sum before AI correction
    };
  }

  /**
   * Compare actual vs projected (for Detective Mode)
   */
  compare(projected: BPRFinancialData, actual: BPRFinancialData) {
    const metrics = ['assets', 'credit', 'dpk', 'equity', 'profit', 'npl', 'bopo', 'ldr', 'roa', 'car'];
    
    return metrics.reduce((acc, metric) => {
      const projValue = projected[metric as keyof BPRFinancialData] as number;
      const actValue = actual[metric as keyof BPRFinancialData] as number;
      const delta = actValue - projValue;
      const deltaPercent = projValue !== 0 ? (delta / projValue) * 100 : 0;
      
      acc[metric] = {
        projected: projValue,
        actual: actValue,
        delta,
        deltaPercent,
      };
      
      return acc;
    }, {} as Record<string, { projected: number; actual: number; delta: number; deltaPercent: number }>);
  }
}
