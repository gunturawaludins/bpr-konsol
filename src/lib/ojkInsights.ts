import type { BPRFinancialData } from './hybridMatrixAlgo';

export interface OJKInsight {
  metric: string;
  category: 'Profil Risiko - Likuiditas' | 'Profil Risiko - Kredit' | 'Permodalan' | 'Rentabilitas';
  severity: 'critical' | 'warning' | 'info' | 'positive';
  title: string;
  message: string;
  delta: number;
  deltaPercent: number;
}

export interface TKSScore {
  category: string;
  score: number;
  maxScore: number;
  rating: 'Sangat Sehat' | 'Sehat' | 'Cukup Sehat' | 'Kurang Sehat' | 'Tidak Sehat';
  components: Array<{
    name: string;
    value: number;
    score: number;
    maxScore: number;
  }>;
}

/**
 * OJK Smart Insight Engine
 * Analyzes financial health based on Bank Indonesia/OJK TKS (Tingkat Kesehatan Syariah) standards
 * 
 * TKS Components:
 * 1. Profil Risiko - Likuiditas: LDR, CR
 * 2. Profil Risiko - Kredit: NPL
 * 3. Permodalan: KPMM/CAR
 * 4. Rentabilitas: ROA, BOPO
 */
export class OJKInsightEngine {
  
  /**
   * Calculate TKS Score based on OJK standards
   */
  calculateTKSScore(data: BPRFinancialData): TKSScore[] {
    const scores: TKSScore[] = [];

    // 1. Profil Risiko - Likuiditas (30 poin total)
    let likuiditasScore = 0;
    let ldrScore = 0;
    let crScore = 0;

    // LDR Scoring (20 poin)
    if (data.ldr >= 80 && data.ldr <= 100) ldrScore = 20;
    else if (data.ldr >= 70 && data.ldr < 80) ldrScore = 15;
    else if (data.ldr >= 100 && data.ldr <= 110) ldrScore = 15;
    else if (data.ldr >= 60 && data.ldr < 70) ldrScore = 10;
    else if (data.ldr > 110 && data.ldr <= 120) ldrScore = 10;
    else if (data.ldr < 60 || data.ldr > 120) ldrScore = 5;

    // CR Scoring (10 poin)
    if (data.cr >= 25 && data.cr <= 40) crScore = 10;
    else if (data.cr >= 20 && data.cr < 25) crScore = 7;
    else if (data.cr > 40 && data.cr <= 50) crScore = 7;
    else if (data.cr >= 15 && data.cr < 20) crScore = 4;
    else if (data.cr < 15 || data.cr > 50) crScore = 2;

    likuiditasScore = ldrScore + crScore;

    scores.push({
      category: 'Profil Risiko - Likuiditas',
      score: likuiditasScore,
      maxScore: 30,
      rating: this.getRating(likuiditasScore, 30),
      components: [
        { name: 'LDR', value: data.ldr, score: ldrScore, maxScore: 20 },
        { name: 'CR', value: data.cr, score: crScore, maxScore: 10 },
      ],
    });

    // 2. Profil Risiko - Kredit (25 poin)
    let kreditScore = 0;
    if (data.npl < 2) kreditScore = 25;
    else if (data.npl >= 2 && data.npl < 5) kreditScore = 20;
    else if (data.npl >= 5 && data.npl < 8) kreditScore = 15;
    else if (data.npl >= 8 && data.npl < 12) kreditScore = 10;
    else if (data.npl >= 12) kreditScore = 5;

    scores.push({
      category: 'Profil Risiko - Kredit',
      score: kreditScore,
      maxScore: 25,
      rating: this.getRating(kreditScore, 25),
      components: [
        { name: 'NPL', value: data.npl, score: kreditScore, maxScore: 25 },
      ],
    });

    // 3. Permodalan (25 poin)
    let permodalanScore = 0;
    if (data.car >= 20) permodalanScore = 25;
    else if (data.car >= 15 && data.car < 20) permodalanScore = 20;
    else if (data.car >= 12 && data.car < 15) permodalanScore = 15;
    else if (data.car >= 10 && data.car < 12) permodalanScore = 10;
    else if (data.car < 10) permodalanScore = 5;

    scores.push({
      category: 'Permodalan',
      score: permodalanScore,
      maxScore: 25,
      rating: this.getRating(permodalanScore, 25),
      components: [
        { name: 'KPMM/CAR', value: data.car, score: permodalanScore, maxScore: 25 },
      ],
    });

    // 4. Rentabilitas (20 poin total)
    let rentabilitasScore = 0;
    let roaScore = 0;
    let bopoScore = 0;

    // ROA Scoring (10 poin)
    if (data.roa > 2.5) roaScore = 10;
    else if (data.roa >= 1.5 && data.roa <= 2.5) roaScore = 8;
    else if (data.roa >= 0.5 && data.roa < 1.5) roaScore = 5;
    else if (data.roa >= 0 && data.roa < 0.5) roaScore = 2;
    else if (data.roa < 0) roaScore = 0;

    // BOPO Scoring (10 poin)
    if (data.bopo < 70) bopoScore = 10;
    else if (data.bopo >= 70 && data.bopo < 85) bopoScore = 8;
    else if (data.bopo >= 85 && data.bopo < 90) bopoScore = 5;
    else if (data.bopo >= 90 && data.bopo < 100) bopoScore = 2;
    else if (data.bopo >= 100) bopoScore = 0;

    rentabilitasScore = roaScore + bopoScore;

    scores.push({
      category: 'Rentabilitas',
      score: rentabilitasScore,
      maxScore: 20,
      rating: this.getRating(rentabilitasScore, 20),
      components: [
        { name: 'ROA', value: data.roa, score: roaScore, maxScore: 10 },
        { name: 'BOPO', value: data.bopo, score: bopoScore, maxScore: 10 },
      ],
    });

    return scores;
  }

  /**
   * Get rating based on score percentage
   */
  private getRating(score: number, maxScore: number): 'Sangat Sehat' | 'Sehat' | 'Cukup Sehat' | 'Kurang Sehat' | 'Tidak Sehat' {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 85) return 'Sangat Sehat';
    if (percentage >= 70) return 'Sehat';
    if (percentage >= 55) return 'Cukup Sehat';
    if (percentage >= 40) return 'Kurang Sehat';
    return 'Tidak Sehat';
  }

  /**
   * Generate insights by comparing before and after merger data
   */
  generateInsights(before: BPRFinancialData, after: BPRFinancialData): OJKInsight[] {
    const insights: OJKInsight[] = [];

    // 1. BOPO Analysis (Rentabilitas - Efisiensi Operasional)
    const bopoDelta = after.bopo - before.bopo;
    const bopoPercentChange = before.bopo > 0 ? (bopoDelta / before.bopo) * 100 : 0;
    
    if (after.bopo >= 100) {
      insights.push({
        metric: 'BOPO',
        category: 'Rentabilitas',
        severity: 'critical',
        title: '🚨 Rentabilitas Kritis - Efisiensi Menurun Drastis',
        message: `BOPO mencapai ${after.bopo.toFixed(2)}%, melebihi 100%. Biaya operasional melebihi pendapatan operasional. Potensi kerugian operasional sangat tinggi dan memerlukan restrukturisasi segera.`,
        delta: bopoDelta,
        deltaPercent: bopoPercentChange,
      });
    } else if (after.bopo >= 90) {
      insights.push({
        metric: 'BOPO',
        category: 'Rentabilitas',
        severity: 'critical',
        title: '⚠️ Rentabilitas - Efisiensi Kritis',
        message: `BOPO ${after.bopo.toFixed(2)}% mendekati atau melewati batas maksimal 90%. Margin keuntungan operasional sangat tipis. Diperlukan optimasi biaya segera.`,
        delta: bopoDelta,
        deltaPercent: bopoPercentChange,
      });
    } else if (bopoDelta > 5) {
      insights.push({
        metric: 'BOPO',
        category: 'Rentabilitas',
        severity: 'warning',
        title: '⚠️ Rentabilitas - Efisiensi Menurun',
        message: `BOPO meningkat ${bopoDelta.toFixed(2)}% dari ${before.bopo.toFixed(2)}% menjadi ${after.bopo.toFixed(2)}%. Sinergi operasional belum optimal pasca merger, perlu evaluasi struktur biaya.`,
        delta: bopoDelta,
        deltaPercent: bopoPercentChange,
      });
    } else if (bopoDelta < -5) {
      insights.push({
        metric: 'BOPO',
        category: 'Rentabilitas',
        severity: 'positive',
        title: '✅ Rentabilitas - Sinergi Efisiensi Berhasil',
        message: `BOPO membaik ${Math.abs(bopoDelta).toFixed(2)}% dari ${before.bopo.toFixed(2)}% menjadi ${after.bopo.toFixed(2)}%. Konsolidasi berhasil meningkatkan efisiensi operasional melalui economies of scale.`,
        delta: bopoDelta,
        deltaPercent: bopoPercentChange,
      });
    }

    // 2. NPL Analysis (Profil Risiko - Kredit)
    const nplDelta = after.npl - before.npl;
    const nplPercentChange = before.npl > 0 ? (nplDelta / before.npl) * 100 : 0;

    if (after.npl >= 12) {
      insights.push({
        metric: 'NPL',
        category: 'Profil Risiko - Kredit',
        severity: 'critical',
        title: '🚨 Profil Risiko Kredit - Sangat Buruk',
        message: `NPL ${after.npl.toFixed(2)}% sangat tinggi (≥12%), melampaui batas kritis. Risiko kredit sangat tinggi dan memerlukan penanganan segera.`,
        delta: nplDelta,
        deltaPercent: nplPercentChange,
      });
    } else if (after.npl >= 8) {
      insights.push({
        metric: 'NPL',
        category: 'Profil Risiko - Kredit',
        severity: 'critical',
        title: '🚨 Profil Risiko Kredit - Buruk',
        message: `NPL ${after.npl.toFixed(2)}% tinggi (8-12%), jauh melampaui ambang batas sehat 5%. Memerlukan perhatian khusus dalam pengelolaan kredit bermasalah dan pembentukan PPAP yang memadai.`,
        delta: nplDelta,
        deltaPercent: nplPercentChange,
      });
    } else if (after.npl >= 5) {
      insights.push({
        metric: 'NPL',
        category: 'Profil Risiko - Kredit',
        severity: 'warning',
        title: '⚠️ Profil Risiko Kredit - Melampaui Batas',
        message: `NPL ${after.npl.toFixed(2)}% melampaui ambang batas sehat 5%. Risiko kredit perlu dikelola dengan lebih ketat.`,
        delta: nplDelta,
        deltaPercent: nplPercentChange,
      });
    } else if (nplDelta > 2) {
      insights.push({
        metric: 'NPL',
        category: 'Profil Risiko - Kredit',
        severity: 'warning',
        title: '⚠️ Profil Risiko Kredit - Memburuk',
        message: `NPL meningkat ${nplDelta.toFixed(2)}% dari ${before.npl.toFixed(2)}% menjadi ${after.npl.toFixed(2)}%. Proses integrasi portofolio kredit perlu evaluasi, kemungkinan ada perbedaan standar underwriting antar BPR.`,
        delta: nplDelta,
        deltaPercent: nplPercentChange,
      });
    } else if (nplDelta < -1) {
      insights.push({
        metric: 'NPL',
        category: 'Profil Risiko - Kredit',
        severity: 'positive',
        title: '✅ Profil Risiko Kredit - Membaik',
        message: `NPL turun ${Math.abs(nplDelta).toFixed(2)}% dari ${before.npl.toFixed(2)}% menjadi ${after.npl.toFixed(2)}%. Konsolidasi berhasil meningkatkan disiplin manajemen risiko kredit.`,
        delta: nplDelta,
        deltaPercent: nplPercentChange,
      });
    }

    // 3. LDR Analysis (Profil Risiko - Likuiditas)
    const ldrDelta = after.ldr - before.ldr;
    const ldrPercentChange = before.ldr > 0 ? (ldrDelta / before.ldr) * 100 : 0;

    if (after.ldr > 120) {
      insights.push({
        metric: 'LDR',
        category: 'Profil Risiko - Likuiditas',
        severity: 'critical',
        title: '🚨 Profil Risiko Likuiditas - Sangat Berisiko',
        message: `LDR ${after.ldr.toFixed(2)}% sangat tinggi (>120%). Bank terlalu agresif menyalurkan kredit, potensi kesulitan likuiditas sangat tinggi jika terjadi penarikan dana besar-besaran.`,
        delta: ldrDelta,
        deltaPercent: ldrPercentChange,
      });
    } else if (after.ldr > 110) {
      insights.push({
        metric: 'LDR',
        category: 'Profil Risiko - Likuiditas',
        severity: 'warning',
        title: '⚠️ Profil Risiko Likuiditas - Tinggi',
        message: `LDR ${after.ldr.toFixed(2)}% melebihi batas optimal 110%. Potensi kesulitan likuiditas perlu diwaspadai.`,
        delta: ldrDelta,
        deltaPercent: ldrPercentChange,
      });
    } else if (after.ldr < 60) {
      insights.push({
        metric: 'LDR',
        category: 'Profil Risiko - Likuiditas',
        severity: 'warning',
        title: '⚠️ Profil Risiko Likuiditas - Sangat Rendah',
        message: `LDR ${after.ldr.toFixed(2)}% sangat rendah (<60%). Bank belum optimal dalam fungsi intermediasi, potensi profitabilitas tidak maksimal.`,
        delta: ldrDelta,
        deltaPercent: ldrPercentChange,
      });
    } else if (after.ldr < 70) {
      insights.push({
        metric: 'LDR',
        category: 'Profil Risiko - Likuiditas',
        severity: 'info',
        title: 'ℹ️ Profil Risiko Likuiditas - Penyaluran Kredit Konservatif',
        message: `LDR ${after.ldr.toFixed(2)}% di bawah 70%. Bank memiliki likuiditas sangat baik namun belum optimal dalam intermediasi. Potensi peningkatan profitabilitas dengan ekspansi kredit terukur.`,
        delta: ldrDelta,
        deltaPercent: ldrPercentChange,
      });
    } else if (ldrDelta > 15) {
      insights.push({
        metric: 'LDR',
        category: 'Profil Risiko - Likuiditas',
        severity: 'info',
        title: 'ℹ️ Profil Risiko Likuiditas - Ekspansi Kredit Signifikan',
        message: `LDR meningkat ${ldrDelta.toFixed(2)}% dari ${before.ldr.toFixed(2)}% menjadi ${after.ldr.toFixed(2)}%. Konsolidasi mendorong ekspansi kredit, perlu monitoring ketat terhadap kualitas kredit baru.`,
        delta: ldrDelta,
        deltaPercent: ldrPercentChange,
      });
    }

    // CR Analysis (Profil Risiko - Likuiditas)
    const crDelta = after.cr - before.cr;
    const crPercentChange = before.cr > 0 ? (crDelta / before.cr) * 100 : 0;

    if (after.cr < 15) {
      insights.push({
        metric: 'CR',
        category: 'Profil Risiko - Likuiditas',
        severity: 'critical',
        title: '🚨 Cash Ratio Kritis',
        message: `CR ${after.cr.toFixed(2)}% sangat rendah (<15%). Cadangan kas sangat terbatas, risiko likuiditas jangka pendek tinggi.`,
        delta: crDelta,
        deltaPercent: crPercentChange,
      });
    } else if (after.cr < 20) {
      insights.push({
        metric: 'CR',
        category: 'Profil Risiko - Likuiditas',
        severity: 'warning',
        title: '⚠️ Cash Ratio Rendah',
        message: `CR ${after.cr.toFixed(2)}% di bawah standar (20-40%). Perlu penguatan cadangan likuiditas jangka pendek.`,
        delta: crDelta,
        deltaPercent: crPercentChange,
      });
    } else if (after.cr > 50) {
      insights.push({
        metric: 'CR',
        category: 'Profil Risiko - Likuiditas',
        severity: 'info',
        title: 'ℹ️ Cash Ratio Sangat Tinggi',
        message: `CR ${after.cr.toFixed(2)}% sangat tinggi (>50%). Likuiditas sangat kuat namun potensi idle fund yang tidak produktif.`,
        delta: crDelta,
        deltaPercent: crPercentChange,
      });
    }

    // 4. CAR/KPMM Analysis (Permodalan)
    const carDelta = after.car - before.car;
    const carPercentChange = before.car > 0 ? (carDelta / before.car) * 100 : 0;

    if (after.car < 10) {
      insights.push({
        metric: 'KPMM/CAR',
        category: 'Permodalan',
        severity: 'critical',
        title: '🚨 Permodalan - Sangat Tidak Memadai',
        message: `KPMM/CAR ${after.car.toFixed(2)}% di bawah 10%, sangat kritis. Bank kekurangan modal untuk menyerap risiko, memerlukan penambahan modal segera.`,
        delta: carDelta,
        deltaPercent: carPercentChange,
      });
    } else if (after.car < 12) {
      insights.push({
        metric: 'KPMM/CAR',
        category: 'Permodalan',
        severity: 'critical',
        title: '🚨 Permodalan - Di Bawah Minimum Regulasi',
        message: `KPMM/CAR ${after.car.toFixed(2)}% di bawah minimum regulasi 12%. Perlu penambahan modal segera atau pembatasan ekspansi.`,
        delta: carDelta,
        deltaPercent: carPercentChange,
      });
    } else if (after.car < 15) {
      insights.push({
        metric: 'KPMM/CAR',
        category: 'Permodalan',
        severity: 'warning',
        title: '⚠️ Permodalan - Mendekati Batas Minimum',
        message: `KPMM/CAR ${after.car.toFixed(2)}% mendekati batas minimum. Buffer modal terbatas, perlu monitoring ketat terhadap ekspansi aset berisiko.`,
        delta: carDelta,
        deltaPercent: carPercentChange,
      });
    } else if (carDelta < -5) {
      insights.push({
        metric: 'KPMM/CAR',
        category: 'Permodalan',
        severity: 'warning',
        title: '⚠️ Permodalan - Menurun Signifikan',
        message: `KPMM/CAR turun ${Math.abs(carDelta).toFixed(2)}% dari ${before.car.toFixed(2)}% menjadi ${after.car.toFixed(2)}%. Meski masih di atas minimum, penurunan perlu diwaspadai jika ekspansi kredit agresif.`,
        delta: carDelta,
        deltaPercent: carPercentChange,
      });
    } else if (carDelta > 3) {
      insights.push({
        metric: 'KPMM/CAR',
        category: 'Permodalan',
        severity: 'positive',
        title: '✅ Permodalan - Menguat',
        message: `KPMM/CAR meningkat ${carDelta.toFixed(2)}% dari ${before.car.toFixed(2)}% menjadi ${after.car.toFixed(2)}%. Buffer modal yang kuat memberikan ruang ekspansi bisnis yang aman.`,
        delta: carDelta,
        deltaPercent: carPercentChange,
      });
    }

    // 5. ROA Analysis (Rentabilitas - Profitabilitas)
    const roaDelta = after.roa - before.roa;
    const roaPercentChange = before.roa > 0 ? (roaDelta / before.roa) * 100 : 0;

    if (after.roa < 0) {
      insights.push({
        metric: 'ROA',
        category: 'Rentabilitas',
        severity: 'critical',
        title: '🚨 Rentabilitas - Kerugian Operasional',
        message: `ROA negatif ${after.roa.toFixed(2)}%. Bank mengalami kerugian, perlu restrukturisasi menyeluruh dan evaluasi model bisnis pasca konsolidasi.`,
        delta: roaDelta,
        deltaPercent: roaPercentChange,
      });
    } else if (after.roa < 0.5) {
      insights.push({
        metric: 'ROA',
        category: 'Rentabilitas',
        severity: 'warning',
        title: '⚠️ Rentabilitas - Sangat Rendah',
        message: `ROA ${after.roa.toFixed(2)}% sangat rendah (<0.5%). Rentabilitas sangat lemah, perlu perbaikan segera.`,
        delta: roaDelta,
        deltaPercent: roaPercentChange,
      });
    } else if (after.roa < 1.5) {
      insights.push({
        metric: 'ROA',
        category: 'Rentabilitas',
        severity: 'warning',
        title: '⚠️ Rentabilitas - Di Bawah Standar',
        message: `ROA ${after.roa.toFixed(2)}% di bawah standar sehat 1.5% (standar OJK TKS). Rentabilitas lemah, perlu optimasi pendapatan atau pengurangan biaya.`,
        delta: roaDelta,
        deltaPercent: roaPercentChange,
      });
    } else if (roaDelta > 0.5) {
      insights.push({
        metric: 'ROA',
        category: 'Rentabilitas',
        severity: 'positive',
        title: '✅ Rentabilitas - Meningkat',
        message: `ROA meningkat ${roaDelta.toFixed(2)}% dari ${before.roa.toFixed(2)}% menjadi ${after.roa.toFixed(2)}%. Konsolidasi berhasil meningkatkan efisiensi dan profitabilitas.`,
        delta: roaDelta,
        deltaPercent: roaPercentChange,
      });
    }

    // 6. Asset Growth Analysis
    const assetGrowth = ((after.assets - before.assets) / before.assets) * 100;
    
    if (Math.abs(assetGrowth) > 50) {
      insights.push({
        metric: 'Total Aset',
        category: 'Rentabilitas',
        severity: assetGrowth > 0 ? 'info' : 'warning',
        title: assetGrowth > 0 ? 'ℹ️ Pertumbuhan Aset Signifikan' : '⚠️ Penyusutan Aset',
        message: assetGrowth > 0 
          ? `Total aset tumbuh ${assetGrowth.toFixed(1)}% pasca konsolidasi. Pertumbuhan pesat memerlukan penguatan infrastruktur dan SDM untuk mengelola skala bisnis yang lebih besar.`
          : `Total aset menyusut ${Math.abs(assetGrowth).toFixed(1)}% dari target matematis. Kemungkinan ada write-off aset bermasalah atau penyesuaian valuasi pasca audit due diligence.`,
        delta: after.assets - before.assets,
        deltaPercent: assetGrowth,
      });
    }

    return insights;
  }

  /**
   * Get overall TKS health status based on composite scoring
   */
  getHealthStatus(data: BPRFinancialData): {
    status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
    score: number;
    label: string;
    tksScores: TKSScore[];
  } {
    const tksScores = this.calculateTKSScore(data);
    const totalScore = tksScores.reduce((sum, s) => sum + s.score, 0);
    const maxScore = 100; // Total: Likuiditas(30) + Kredit(25) + Permodalan(25) + Rentabilitas(20)

    // Determine status based on TKS composite score
    let status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
    let label: string;

    const percentage = (totalScore / maxScore) * 100;

    if (percentage >= 85) {
      status = 'excellent';
      label = 'Sangat Sehat (PK-1)';
    } else if (percentage >= 70) {
      status = 'good';
      label = 'Sehat (PK-2)';
    } else if (percentage >= 55) {
      status = 'fair';
      label = 'Cukup Sehat (PK-3)';
    } else if (percentage >= 40) {
      status = 'poor';
      label = 'Kurang Sehat (PK-4)';
    } else {
      status = 'critical';
      label = 'Tidak Sehat (PK-5)';
    }

    return { status, score: totalScore, label, tksScores };
  }
}
