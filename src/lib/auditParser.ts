import * as XLSX from 'xlsx';
import type { BPRFinancialData } from './hybridMatrixAlgo';

/**
 * DETECTIVE MODE: Pure Audit Parser
 * No AI prediction - just parse and compare Math Sum vs Actual Result
 */

export interface AuditData {
  individualBPRs: BPRFinancialData[];
  actualResult: BPRFinancialData;
  mathematicalSum: BPRFinancialData;
  unitMultiplier: number;
}

export class AuditParser {
  private readonly AGGREGATE_KEYWORDS = ['total', 'jumlah', 'rata-rata', 'average', 'sum', 'gabungan'];
  private readonly BEFORE_MERGER_KEYWORDS = ['sebelum', 'before', 'pre-merger', 'pra'];
  private readonly AFTER_MERGER_KEYWORDS = ['sesudah', 'setelah', 'after', 'post-merger', 'realisasi'];

  /**
   * Parse historical Excel file for audit
   * Struktur: BPR individual (sebelum) + baris "Sesudah" (hasil gabungan, bisa multi-year)
   */
  async parseFile(file: File): Promise<AuditData> {
    // Gunakan ExcelParser yang sama dengan Oracle Mode agar semua file terbaca konsisten
    const { ExcelParser } = await import('./excelParser');
    const excelParser = new ExcelParser();

    const { individualBPRs, afterMergerResults, unitMultiplier } = await excelParser.parseFile(file);

    if (!individualBPRs || individualBPRs.length === 0) {
      throw new Error('Tidak ada data BPR individual yang valid ditemukan. Pastikan Excel berisi section "Sebelum Penggabungan" dengan data BPR.');
    }

    if (!afterMergerResults || afterMergerResults.length === 0) {
      throw new Error('Data "Sesudah Merger" tidak ditemukan. Pastikan ada section "Sesudah Penggabungan" dengan data yang valid.');
    }

    // Calculate SIMPLE AVERAGE of all "Sesudah" data (sesuai permintaan Detective Mode)
    const actualResult = this.calculateSimpleAverage(afterMergerResults);

    // Calculate mathematical sum from individual BPRs (weighted average for ratios)
    const mathematicalSum = this.calculateMathematicalSum(individualBPRs);

    return { individualBPRs, actualResult, mathematicalSum, unitMultiplier };
  }


  /**
   * Calculate simple average of "Sesudah" results
   */
  private calculateSimpleAverage(results: BPRFinancialData[]): BPRFinancialData {
    const count = results.length;
    if (count === 0) throw new Error('No after-merger results to average');

    const sumNominals = {
      assets: results.reduce((sum, r) => sum + r.assets, 0) / count,
      credit: results.reduce((sum, r) => sum + r.credit, 0) / count,
      dpk: results.reduce((sum, r) => sum + r.dpk, 0) / count,
      equity: results.reduce((sum, r) => sum + r.equity, 0) / count,
      profit: results.reduce((sum, r) => sum + r.profit, 0) / count,
    };

    // Simple average for ratios
    const avgRatio = (field: keyof BPRFinancialData) => {
      const sum = results.reduce((acc, r) => acc + (r[field] as number), 0);
      return sum / count;
    };

    return {
      name: 'Sesudah Penggabungan (Rata-rata)',
      assets: sumNominals.assets,
      credit: sumNominals.credit,
      dpk: sumNominals.dpk,
      equity: sumNominals.equity,
      profit: sumNominals.profit,
      npl: avgRatio('npl'),
      bopo: avgRatio('bopo'),
      ldr: avgRatio('ldr'),
      roa: avgRatio('roa'),
      car: avgRatio('car'),
      cr: avgRatio('cr'),
    };
  }

  /**
   * Calculate pure mathematical sum of individual BPRs
   */
  private calculateMathematicalSum(bprs: BPRFinancialData[]): BPRFinancialData {
    const totalAssets = bprs.reduce((sum, bpr) => sum + bpr.assets, 0);
    
    // Sum nominals
    const sumNominals = {
      assets: totalAssets,
      credit: bprs.reduce((sum, bpr) => sum + bpr.credit, 0),
      dpk: bprs.reduce((sum, bpr) => sum + bpr.dpk, 0),
      equity: bprs.reduce((sum, bpr) => sum + bpr.equity, 0),
      profit: bprs.reduce((sum, bpr) => sum + bpr.profit, 0),
    };

    // Weighted average for ratios (by assets)
    const weightedAvg = (field: keyof BPRFinancialData) => {
      const sum = bprs.reduce((acc, bpr) => acc + (bpr[field] as number) * bpr.assets, 0);
      return totalAssets > 0 ? sum / totalAssets : 0;
    };

    return {
      name: '∑ Total Gabungan (Matematis)',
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
  }

  /**
   * Parse a single row
   */
  private parseRow(row: any[], multiplier: number): BPRFinancialData | null {
    if (!row || row.length < 5) return null;

    const getValue = (index: number): number => {
      if (index >= row.length) return 0;
      const val = row[index];
      if (val === null || val === undefined || val === '') return 0;
      
      let strVal = String(val).trim();
      const isNegative = strVal.startsWith('(') && strVal.endsWith(')');
      if (isNegative) strVal = strVal.slice(1, -1);
      
      const numVal = parseFloat(strVal.replace(/[^0-9.-]/g, ''));
      if (isNaN(numVal)) return 0;
      
      return (isNegative ? -numVal : numVal) * multiplier;
    };

    const getPercent = (index: number): number => {
      if (index >= row.length) return 0;
      const val = row[index];
      if (val === null || val === undefined || val === '') return 0;
      
      let strVal = String(val).trim();
      const isNegative = strVal.startsWith('(') && strVal.endsWith(')');
      if (isNegative) strVal = strVal.slice(1, -1);
      
      const numVal = parseFloat(strVal.replace(/[^0-9.-]/g, ''));
      if (isNaN(numVal)) return 0;
      
      return isNegative ? -numVal : numVal;
    };

    // Find name column
    let nameIndex = 2;
    for (let i = 0; i < Math.min(5, row.length); i++) {
      const cell = String(row[i] || '').toLowerCase();
      if (cell.includes('bpr') || cell.includes('pt ') || 
          this.AFTER_MERGER_KEYWORDS.some(kw => cell.includes(kw))) {
        nameIndex = i;
        break;
      }
    }

    const name = String(row[nameIndex] || '').trim();
    if (!name || name.length < 2) return null;

    // Column indices based on standard format
    const modalIndex = 5;
    const asetIndex = 6;
    const kydIndex = 7;
    const dpkIndex = 8;
    const lrIndex = 9;
    const kpmmIndex = 10;
    const npfIndex = 11;
    const roaIndex = 12;
    const bopoIndex = 13;
    const ldrIndex = 15;
    const crIndex = 16;

    return {
      name,
      assets: getValue(asetIndex),
      credit: getValue(kydIndex),
      dpk: getValue(dpkIndex),
      equity: getValue(modalIndex),
      profit: getValue(lrIndex),
      npl: getPercent(npfIndex),
      bopo: getPercent(bopoIndex),
      ldr: getPercent(ldrIndex),
      roa: getPercent(roaIndex),
      car: getPercent(kpmmIndex),
      cr: getPercent(crIndex),
    };
  }

  private detectUnitMultiplier(data: any[][]): number {
    const flatText = data.flat().join(' ').toLowerCase();
    if (flatText.includes('dalam ribuan') || flatText.includes('ribuan rupiah') || flatText.includes('000')) {
      return 1000;
    }
    return 1;
  }

  private isAggregateRow(row: any[]): boolean {
    const firstCells = row.slice(0, 5).map(cell => String(cell || '').toLowerCase());
    return this.AGGREGATE_KEYWORDS.some(keyword => 
      firstCells.some(cell => cell.includes(keyword))
    );
  }
}
