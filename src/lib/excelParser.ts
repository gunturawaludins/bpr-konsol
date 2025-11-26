import * as XLSX from 'xlsx';
import type { BPRFinancialData } from './hybridMatrixAlgo';

/**
 * Robust Excel parser for BPR financial data
 * Handles multi-level headers, Indonesian format, and various layouts
 */

export interface ParsedExcelData {
  individualBPRs: BPRFinancialData[];
  mergedResult?: BPRFinancialData;
  afterMergerResults?: BPRFinancialData[];
  unitMultiplier: number; // 1 for full rupiah, 1000 for thousands
}

export class ExcelParser {
  private readonly AGGREGATE_KEYWORDS = ['total', 'jumlah', 'rata-rata', 'average', 'sum'];
  private readonly BEFORE_MERGER_KEYWORDS = ['sebelum', 'before', 'pre-merger'];
  private readonly AFTER_MERGER_KEYWORDS = ['sesudah', 'setelah', 'after', 'post-merger'];

  /**
   * Parse Excel file
   */
  async parseFile(file: File): Promise<ParsedExcelData> {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawData = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' }) as any[][];

    // Detect unit multiplier
    const unitMultiplier = this.detectUnitMultiplier(rawData);

    // Find section boundaries
    const sections = this.findSections(rawData);
    
    // Parse individual BPRs (before merger)
    const individualBPRs: BPRFinancialData[] = [];
    if (sections.beforeMerger) {
      const beforeData = this.parseSection(rawData, sections.beforeMerger.start, sections.beforeMerger.end, unitMultiplier);
      individualBPRs.push(...beforeData.filter(bpr => !this.isAggregateRow([bpr.name])));
    }

    // Parse merged result (after merger)
    let mergedResult: BPRFinancialData | undefined;
    const afterMergerResults: BPRFinancialData[] = [];

    if (sections.afterMerger && sections.afterMerger.length > 0) {
      // Collect all after-merger data across all sections
      for (const section of sections.afterMerger) {
        const sectionData = this.parseSection(rawData, section.start, section.end, unitMultiplier);
        afterMergerResults.push(...sectionData);
      }

      // Get the latest after-merger data for Oracle mode (first non-aggregate row in latest section)
      const latestSection = sections.afterMerger[sections.afterMerger.length - 1];
      const latestData = this.parseSection(rawData, latestSection.start, latestSection.end, unitMultiplier);
      if (latestData.length > 0) {
        mergedResult = latestData[0];
      }
    }

    if (individualBPRs.length === 0) {
      throw new Error('No valid BPR data found. Please ensure the Excel file contains "Sebelum Penggabungan" section with BPR data.');
    }

    return { individualBPRs, mergedResult, afterMergerResults, unitMultiplier };
  }

  /**
   * Find section boundaries in the Excel sheet
   */
  private findSections(data: any[][]): {
    beforeMerger?: { start: number; end: number };
    afterMerger: { start: number; end: number }[];
  } {
    let beforeMerger: { start: number; end: number } | undefined;
    const afterMerger: { start: number; end: number }[] = [];

    for (let i = 0; i < data.length; i++) {
      const rowText = data[i].join(' ').toLowerCase();
      
      // Check for "before merger" section
      if (this.BEFORE_MERGER_KEYWORDS.some(kw => rowText.includes(kw))) {
        const sectionStart = i + 1;
        let sectionEnd = i + 1;
        
        // Find end of section (next section header or end of data)
        for (let j = sectionStart; j < data.length; j++) {
          const nextRowText = data[j].join(' ').toLowerCase();
          if (this.AFTER_MERGER_KEYWORDS.some(kw => nextRowText.includes(kw)) || 
              this.BEFORE_MERGER_KEYWORDS.some(kw => nextRowText.includes(kw))) {
            sectionEnd = j;
            break;
          }
          if (j === data.length - 1) sectionEnd = j + 1;
        }
        
        beforeMerger = { start: sectionStart, end: sectionEnd };
      }
      
      // Check for "after merger" sections
      if (this.AFTER_MERGER_KEYWORDS.some(kw => rowText.includes(kw))) {
        const sectionStart = i + 1;
        let sectionEnd = i + 1;
        
        // Find end of section
        for (let j = sectionStart; j < data.length; j++) {
          const nextRowText = data[j].join(' ').toLowerCase();
          if (this.AFTER_MERGER_KEYWORDS.some(kw => nextRowText.includes(kw)) || 
              this.BEFORE_MERGER_KEYWORDS.some(kw => nextRowText.includes(kw))) {
            sectionEnd = j;
            break;
          }
          if (j === data.length - 1) sectionEnd = j + 1;
        }
        
        afterMerger.push({ start: sectionStart, end: sectionEnd });
      }
    }

    return { beforeMerger, afterMerger };
  }

  /**
   * Parse a section of data
   */
  private parseSection(
    data: any[][], 
    startRow: number, 
    endRow: number, 
    multiplier: number
  ): BPRFinancialData[] {
    const result: BPRFinancialData[] = [];

    for (let i = startRow; i < endRow; i++) {
      const row = data[i];
      if (!row || row.length === 0) continue;
      
      // Skip aggregate rows
      if (this.isAggregateRow(row)) continue;

      // Try to parse the row
      const bpr = this.parseRowAdvanced(row, multiplier);
      if (bpr) result.push(bpr);
    }

    return result;
  }

  /**
   * Advanced row parser that handles Indonesian BPR format
   */
  private parseRowAdvanced(row: any[], multiplier: number): BPRFinancialData | null {
    // Skip empty rows
    if (!row || row.length < 5) return null;

    // Common column positions based on the provided format:
    // [PERIODE, SANDI, ANGGOTA/NAMA, PROVINSI, DATI II, MODAL DISETOR, TOTAL ASET, KYD, DPK, L/R, KPMM, NPF/NPL, ROA, BOPO, NI/NIM, FDR/LDR, CR]
    
    const getValue = (index: number): number => {
      if (index >= row.length) return 0;
      const val = row[index];
      if (val === null || val === undefined || val === '') return 0;
      
      // Handle parentheses for negative numbers
      let strVal = String(val).trim();
      const isNegative = strVal.startsWith('(') && strVal.endsWith(')');
      if (isNegative) {
        strVal = strVal.slice(1, -1);
      }
      
      const numVal = parseFloat(strVal.replace(/[^0-9.-]/g, ''));
      if (isNaN(numVal)) return 0;
      
      return (isNegative ? -numVal : numVal) * multiplier;
    };

    const getPercent = (index: number): number => {
      if (index >= row.length) return 0;
      const val = row[index];
      if (val === null || val === undefined || val === '') return 0;
      
      // Handle parentheses for negative numbers
      let strVal = String(val).trim();
      const isNegative = strVal.startsWith('(') && strVal.endsWith(')');
      if (isNegative) {
        strVal = strVal.slice(1, -1);
      }
      
      const numVal = parseFloat(strVal.replace(/[^0-9.-]/g, ''));
      if (isNaN(numVal)) return 0;
      
      return isNegative ? -numVal : numVal;
    };

    // Try to find name column (usually column 2 or has "PT BPR" text)
    let nameIndex = 2;
    for (let i = 0; i < Math.min(5, row.length); i++) {
      const cell = String(row[i] || '').toLowerCase();
      if (cell.includes('bpr') || cell.includes('pt ')) {
        nameIndex = i;
        break;
      }
    }

    const name = String(row[nameIndex] || '').trim();
    if (!name || name.length < 2) return null;

    // Based on the format: [0:Periode, 1:Sandi, 2:Anggota, 3:Provinsi, 4:Dati II, 5:Modal, 6:Aset, 7:KYD, 8:DPK, 9:L/R, 10:KPMM, 11:NPF, 12:ROA, 13:BOPO, 14:NI/NIM, 15:FDR/LDR, 16:CR]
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

  /**
   * Detect if amounts are in thousands or full rupiah
   */
  private detectUnitMultiplier(data: any[][]): number {
    const flatText = data.flat().join(' ').toLowerCase();
    if (flatText.includes('dalam ribuan') || flatText.includes('ribuan rupiah') || flatText.includes('000')) {
      return 1000;
    }
    return 1;
  }

  /**
   * Check if row is an aggregate (Total/Jumlah/Rata-rata)
   */
  private isAggregateRow(row: any[]): boolean {
    const firstCells = row.slice(0, 3).map(cell => String(cell || '').toLowerCase());
    return this.AGGREGATE_KEYWORDS.some(keyword => 
      firstCells.some(cell => cell.includes(keyword))
    );
  }
}
