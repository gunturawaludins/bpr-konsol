import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { BPRFinancialData, MergerProjection } from './hybridMatrixAlgo';

export class PDFExporter {
  private doc: jsPDF;

  constructor() {
    this.doc = new jsPDF('p', 'mm', 'a4');
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }

  private addHeader(title: string) {
    this.doc.setFillColor(17, 55, 95); // Primary color
    this.doc.rect(0, 0, 210, 40, 'F');
    
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFontSize(24);
    this.doc.text(title, 105, 20, { align: 'center' });
    
    this.doc.setFontSize(12);
    this.doc.text('BPR Merger Analytics Platform', 105, 30, { align: 'center' });
    
    const date = new Date().toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    this.doc.setFontSize(10);
    this.doc.text(`Generated: ${date}`, 105, 36, { align: 'center' });
  }

  exportOracleReport(
    bprList: BPRFinancialData[],
    projections: {
      pessimistic: MergerProjection;
      realistic: MergerProjection;
      optimistic: MergerProjection;
    }
  ): void {
    this.addHeader('Oracle Mode Report');
    
    let yPos = 50;
    
    // BPR List Section
    this.doc.setTextColor(0, 0, 0);
    this.doc.setFontSize(14);
    this.doc.text('BPR yang Akan Digabung', 14, yPos);
    yPos += 8;
    
    this.doc.setFontSize(10);
    bprList.forEach((bpr, idx) => {
      this.doc.text(`${idx + 1}. ${bpr.name} - ${this.formatCurrency(bpr.assets)}`, 20, yPos);
      yPos += 6;
    });
    
    yPos += 10;
    
    // Projections Table
    const scenarios = [
      { name: 'Matematis Murni (Pesimis)', data: projections.pessimistic },
      { name: 'AI Projection (Realistis)', data: projections.realistic },
      { name: 'Target Optimis', data: projections.optimistic },
    ];
    
    scenarios.forEach((scenario, idx) => {
      if (idx > 0) {
        this.doc.addPage();
        yPos = 20;
      }
      
      this.doc.setFontSize(14);
      this.doc.setTextColor(17, 55, 95);
      this.doc.text(scenario.name, 14, yPos);
      yPos += 10;
      
      autoTable(this.doc, {
        startY: yPos,
        head: [['Metrik', 'Nilai']],
        body: [
          ['Total Aset', this.formatCurrency(scenario.data.assets)],
          ['Kredit', this.formatCurrency(scenario.data.credit)],
          ['DPK', this.formatCurrency(scenario.data.dpk)],
          ['Modal', this.formatCurrency(scenario.data.equity)],
          ['Laba Proyeksi', this.formatCurrency(scenario.data.profit)],
          ['NPL', `${scenario.data.npl.toFixed(2)}%`],
          ['LDR', `${scenario.data.ldr.toFixed(2)}%`],
          ['BOPO', `${scenario.data.bopo.toFixed(2)}%`],
          ['ROA', `${scenario.data.roa.toFixed(2)}%`],
          ['CAR', `${scenario.data.car.toFixed(2)}%`],
        ],
        theme: 'striped',
        headStyles: {
          fillColor: [17, 55, 95],
          textColor: 255,
          fontSize: 11,
          fontStyle: 'bold',
        },
        styles: {
          fontSize: 10,
          cellPadding: 4,
        },
        columnStyles: {
          0: { fontStyle: 'bold' },
        },
      });
      
      yPos = (this.doc as any).lastAutoTable.finalY + 15;
      
      // Health indicators
      this.doc.setFontSize(12);
      this.doc.text('Indikator Kesehatan', 14, yPos);
      yPos += 8;
      
      this.doc.setFontSize(9);
      const indicators = [
        { name: 'NPL', value: scenario.data.npl, good: scenario.data.npl < 5, threshold: '< 5%' },
        { name: 'LDR', value: scenario.data.ldr, good: scenario.data.ldr >= 78 && scenario.data.ldr <= 92, threshold: '78-92%' },
        { name: 'BOPO', value: scenario.data.bopo, good: scenario.data.bopo < 80, threshold: '< 80%' },
        { name: 'ROA', value: scenario.data.roa, good: scenario.data.roa > 1.5, threshold: '> 1.5%' },
        { name: 'CAR', value: scenario.data.car, good: scenario.data.car > 12, threshold: '> 12%' },
      ];
      
      indicators.forEach(ind => {
        const status = ind.good ? 'SEHAT' : 'PERHATIAN';
        this.doc.setTextColor(ind.good ? 34 : 255, ind.good ? 139 : 140, ind.good ? 34 : 0);
        this.doc.text(`${ind.name}: ${ind.value.toFixed(2)}% ${status} (Target: ${ind.threshold})`, 20, yPos);
        yPos += 6;
      });
    });
    
    // Save
    this.doc.save(`Oracle_Report_${Date.now()}.pdf`);
  }

  exportDetectiveReport(
    bprList: BPRFinancialData[],
    mergedResult: BPRFinancialData,
    comparison: any
  ): void {
    this.addHeader('Detective Mode Report');
    
    let yPos = 50;
    
    // Summary
    this.doc.setTextColor(0, 0, 0);
    this.doc.setFontSize(14);
    this.doc.text('Ringkasan Audit Merger', 14, yPos);
    yPos += 10;
    
    this.doc.setFontSize(10);
    this.doc.text(`Jumlah BPR yang Digabung: ${bprList.length}`, 20, yPos);
    yPos += 6;
    this.doc.text(`BPR: ${bprList.map(b => b.name).join(', ')}`, 20, yPos);
    yPos += 10;
    
    // Comparison Table
    this.doc.setFontSize(14);
    this.doc.setTextColor(17, 55, 95);
    this.doc.text('Perbandingan: Proyeksi AI vs Realisasi', 14, yPos);
    yPos += 10;
    
    const comparisonData = Object.entries(comparison).map(([key, value]: [string, any]) => {
      const isPercent = ['npl', 'bopo', 'ldr', 'roa', 'car'].includes(key);
      const deltaIndicator = value.deltaPercent > 1 ? '↑' : value.deltaPercent < -1 ? '↓' : '~';
      
      return [
        key.toUpperCase(),
        isPercent ? `${value.projected.toFixed(2)}%` : this.formatCurrency(value.projected),
        isPercent ? `${value.actual.toFixed(2)}%` : this.formatCurrency(value.actual),
        `${deltaIndicator} ${value.deltaPercent.toFixed(1)}%`,
      ];
    });
    
    autoTable(this.doc, {
      startY: yPos,
      head: [['Metrik', 'Proyeksi AI', 'Realisasi', 'Selisih']],
      body: comparisonData,
      theme: 'striped',
      headStyles: {
        fillColor: [17, 55, 95],
        textColor: 255,
        fontSize: 11,
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      columnStyles: {
        0: { fontStyle: 'bold', halign: 'left' },
        1: { halign: 'right' },
        2: { halign: 'right', fontStyle: 'bold' },
        3: { halign: 'center' },
      },
    });
    
    // Analysis
    this.doc.addPage();
    this.doc.setFontSize(14);
    this.doc.setTextColor(17, 55, 95);
    this.doc.text('Analisis Kesenjangan', 14, 20);
    
    yPos = 30;
    this.doc.setFontSize(10);
    this.doc.setTextColor(0, 0, 0);
    
    const gaps = Object.entries(comparison)
      .filter(([_, value]: [string, any]) => Math.abs(value.deltaPercent) > 5)
      .sort((a: [string, any], b: [string, any]) => Math.abs(b[1].deltaPercent) - Math.abs(a[1].deltaPercent));
    
    if (gaps.length > 0) {
      this.doc.text('Kesenjangan Signifikan (>5%):', 20, yPos);
      yPos += 8;
      
      gaps.forEach(([key, value]: [string, any]) => {
        const direction = value.deltaPercent > 0 ? 'lebih tinggi' : 'lebih rendah';
        this.doc.text(
          `• ${key.toUpperCase()}: ${Math.abs(value.deltaPercent).toFixed(1)}% ${direction} dari proyeksi`,
          25,
          yPos
        );
        yPos += 6;
      });
    } else {
      this.doc.text('Tidak ada kesenjangan signifikan. Proyeksi sangat akurat!', 20, yPos);
    }
    
    // Save
    this.doc.save(`Detective_Report_${Date.now()}.pdf`);
  }
}
