import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Sparkles, BarChart3, Shield } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary to-accent text-primary-foreground">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6">BPR Merger Analytics Platform</h1>
            <p className="text-xl opacity-90 mb-8">
              Analytical Engine untuk Menganalisis & Mensimulasikan Merger BPR dengan Machine Learning
            </p>
            <div className="flex gap-4 justify-center">
              <Link to="/detective">
                <Button size="lg" variant="secondary" className="gap-2">
                  <Search className="w-5 h-5" />
                  Mode Detective
                </Button>
              </Link>
              <Link to="/oracle">
                <Button size="lg" variant="secondary" className="gap-2">
                  <Sparkles className="w-5 h-5" />
                  Mode Oracle
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">Dua Mode Operasi</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Platform ini menggunakan algoritma Hybrid Matrix Delta-Ratio dengan accounting interlock
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>Detective Mode</CardTitle>
              <CardDescription>Audit Kinerja Pasca-Merger Historis</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Perbandingan sebelum vs sesudah konsolidasi</li>
                <li>• Analisis TKS (Likuiditas, Kredit, Permodalan, Rentabilitas)</li>
                <li>• Visualisasi treemap risiko aset & struktur pendanaan</li>
                <li>• Tabel detail komparasi metrik keuangan</li>
              </ul>
              <Link to="/detective">
                <Button className="w-full mt-6">Mulai Audit</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-accent" />
              </div>
              <CardTitle>Oracle Mode</CardTitle>
              <CardDescription>Simulasi Proyeksi Merger Baru</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Proyeksi keuangan multi-skenario konsolidasi</li>
                <li>• 3 skenario: Matematis, AI Projection, Target</li>
                <li>• Smart Insights analisis tingkat kesehatan</li>
                <li>• Radar chart kesehatan & proyeksi line chart</li>
              </ul>
              <Link to="/oracle">
                <Button className="w-full mt-6">Mulai Simulasi</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Key Features */}
        <div className="mt-20 grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Algoritma Hybrid</h3>
            <p className="text-sm text-muted-foreground">
              Kombinasi agregasi matematis + koreksi ML + accounting interlock
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Validasi Akurasi</h3>
            <p className="text-sm text-muted-foreground">
              Mencegah NaN/Infinite, deteksi unit otomatis, accounting interlock
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Parsing Excel Robust</h3>
            <p className="text-sm text-muted-foreground">
              Deteksi header otomatis, filter Total/Jumlah, multi-format support
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
