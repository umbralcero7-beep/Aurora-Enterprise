
"use client"

import { useState, useRef } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';
import { useLanguage } from '@/context/language-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { 
  Settings, 
  Store, 
  Calculator, 
  PackageSearch, 
  ShieldCheck,
  Save,
  Loader2,
  Users,
  UserCircle,
  Upload,
  FileSpreadsheet,
  BrainCircuit,
  CheckCircle2,
  Table as TableIcon,
  Download,
  Info
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import Link from 'next/link';
import * as XLSX from 'xlsx';
import { analyzeExcelData } from "@/ai/flows/excel-analysis-flow";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function SettingsPage() {
  const { t } = useLanguage();
  const db = useFirestore();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Import State
  const [importing, setImporting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);

  const configRef = useMemoFirebase(() => doc(db, "config", "general"), [db]);
  const { data: config, loading } = useDoc(configRef);

  const [formData, setFormData] = useState({
    businessName: '',
    taxId: '',
    address: '',
    currency: 'COP',
    taxRate: 15,
    lowStockThreshold: 10,
    defaultInvoiceType: 'Fiscal'
  });

  const handleSave = async () => {
    if (!db) return;
    setSaving(true);
    try {
      await setDoc(configRef!, formData, { merge: true });
      toast({
        title: "Configuración Guardada",
        description: "Los ajustes del sistema se han actualizado correctamente.",
      });
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const downloadTemplate = () => {
    const templateData = [
      { 
        Categoría: "HAMBURGUESAS", 
        Producto: "Sencilla", 
        Descripción: "Lechuga, Tomate, Cebolla, Papa fosforo, Carne artesanal, Queso y Tocineta", 
        "Precio 1": "18.000,00",
      },
      { 
        Categoría: "BEBIDAS", 
        Producto: "Gaseosa x 350 ml", 
        Descripción: "Gaseosa presentación personal", 
        "Precio 1": "3.500,00",
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Carta Aurora");
    XLSX.writeFile(wb, "Plantilla_Carta_Aurora.xlsx");
    
    toast({
      title: "Plantilla Descargada",
      description: "Usa este archivo como base para cargar tu menú.",
    });
  };

  const cleanPrice = (val: any) => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    
    // Normalización de precios: 18.000,50 -> 18000.50
    let cleaned = String(val).replace(/[$\s]/g, '');
    
    // Si tiene coma y punto, asumimos punto miles, coma decimal
    if (cleaned.includes(',') && cleaned.includes('.')) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } 
    // Si solo tiene coma, podría ser decimal (formato latino)
    else if (cleaned.includes(',')) {
      // Heurístico: si hay exactamente 2 dígitos tras la coma, es decimal
      const parts = cleaned.split(',');
      if (parts[1].length === 2) {
        cleaned = cleaned.replace(',', '.');
      } else {
        // Podría ser miles (aunque inusual usar coma para miles y nada para decimal)
        cleaned = cleaned.replace(',', '');
      }
    }
    // Si solo tiene punto
    else if (cleaned.includes('.')) {
      // Heurístico: si hay 3 dígitos después del punto al final, es probable que sea miles
      const parts = cleaned.split('.');
      if (parts[parts.length - 1].length === 3) {
        cleaned = cleaned.replace(/\./g, '');
      }
    }

    return parseFloat(cleaned) || 0;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const sanitizedData = JSON.parse(JSON.stringify(data));
        setPreviewData(sanitizedData);
        
        setAnalyzing(true);
        try {
          const result = await analyzeExcelData({
            filename: file.name,
            rawData: sanitizedData
          });
          setAnalysisResult(result);
        } catch (err) {
          console.error("Error en análisis IA:", err);
        } finally {
          setAnalyzing(false);
        }
      } catch (excelErr) {
        console.error("Error leyendo Excel:", excelErr);
        toast({ variant: "destructive", title: "Error de Archivo", description: "No se pudo leer el archivo Excel." });
      }
    };
    reader.readAsBinaryString(file);
  };

  const executeImport = async () => {
    if (!db || previewData.length === 0) return;
    setImporting(true);
    
    try {
      const menuColRef = collection(db, "menu");
      
      for (const item of previewData) {
        const category = item.Categoría || item.Categoria || item.category || "General";
        const name = item.Producto || item.Nombre || item.name || "Sin nombre";
        const description = item.Descripción || item.Descripcion || item.description || "";
        const rawPrice = item["Precio 1"] || item.Precio || item.price || 0;
        const price = cleanPrice(rawPrice);

        const dataToSave = {
          name,
          description,
          price,
          category,
          available: true,
          imageUrl: item.Imagen || item.imageUrl || "",
          createdAt: new Date().toISOString(),
        };
        await addDoc(menuColRef, dataToSave);
      }
      
      toast({ 
        title: "Importación Finalizada", 
        description: `Se han cargado ${previewData.length} platos a la carta de Aurora.` 
      });
      setPreviewData([]);
      setAnalysisResult(null);
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Error", description: "No se pudo completar la importación." });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="font-bold text-primary animate-pulse uppercase text-xs tracking-widest font-michroma">Sincronizando Aurora...</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-[1400px] mx-auto bg-white min-h-full">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-black font-michroma text-slate-900 uppercase tracking-tighter flex items-center gap-3">
            <Settings className="h-7 w-7 text-primary" />
            Configuración de Sistema
          </h1>
          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1 italic">Administración Global ERP + CRM</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-primary hover:bg-primary/90 font-black text-[10px] uppercase tracking-widest h-12 px-10 rounded-2xl shadow-xl shadow-primary/20">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Guardar Cambios
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        <div className="lg:col-span-1 space-y-8">
          <Card className="rounded-[2rem] border-slate-100 shadow-xl shadow-slate-200/40 p-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Accesos de Autoridad</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="ghost" className="w-full justify-start gap-4 h-12 rounded-xl font-bold text-xs hover:bg-slate-50" asChild>
                <Link href="/settings/users">
                  <Users className="h-4 w-4 text-primary" />
                  Gestión de Personal
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-4 h-12 rounded-xl font-bold text-xs hover:bg-slate-50" asChild>
                <Link href="/settings/profile">
                  <UserCircle className="h-4 w-4 text-primary" />
                  Mi Perfil Aurora
                </Link>
              </Button>
            </CardContent>
          </Card>
          
          <div className="p-6 bg-slate-900 rounded-[2rem] text-white space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h4 className="text-[10px] font-black uppercase tracking-widest">Seguridad Umbral</h4>
            </div>
            <p className="text-[11px] text-slate-400 font-bold leading-relaxed">
              Cero supervisa constantemente la integridad de la base de datos y la facturación fiscal.
            </p>
          </div>
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue="business" className="w-full space-y-10">
            <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-14 w-full grid grid-cols-4 border border-slate-100">
              <TabsTrigger value="business" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Store className="mr-2 h-4 w-4" /> Negocio
              </TabsTrigger>
              <TabsTrigger value="billing" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Calculator className="mr-2 h-4 w-4" /> Impuestos
              </TabsTrigger>
              <TabsTrigger value="inventory" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <PackageSearch className="mr-2 h-4 w-4" /> Stock
              </TabsTrigger>
              <TabsTrigger value="import" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white shadow-lg">
                <Upload className="mr-2 h-4 w-4" /> Importar Carta
              </TabsTrigger>
            </TabsList>

            <TabsContent value="business">
              <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8">
                <CardHeader className="p-0 pb-8">
                  <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter font-michroma">Datos Legales</CardTitle>
                  <CardDescription className="text-xs font-bold text-slate-400">Información del establecimiento para facturación fiscal.</CardDescription>
                </CardHeader>
                <CardContent className="p-0 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nombre Comercial</Label>
                      <Input 
                        value={formData.businessName} 
                        onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                        className="h-12 rounded-xl bg-slate-50 border-none"
                        placeholder="Ej: Aurora Bistro"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">RUC / NIT</Label>
                      <Input 
                        value={formData.taxId} 
                        onChange={(e) => setFormData({...formData, taxId: e.target.value})}
                        className="h-12 rounded-xl bg-slate-50 border-none"
                        placeholder="000-000-000"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dirección</Label>
                    <Input 
                      value={formData.address} 
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="h-12 rounded-xl bg-slate-50 border-none"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="import">
              <div className="space-y-8">
                <Card className="rounded-[2.5rem] border-slate-100 shadow-xl overflow-hidden bg-slate-50/30">
                  <CardHeader className="p-8">
                    <div className="flex justify-between items-center">
                      <div className="space-y-1">
                        <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter flex items-center gap-3 font-michroma">
                          <Info className="h-6 w-6 text-secondary" />
                          Estructura de Carta Híbrida
                        </CardTitle>
                        <CardDescription className="text-xs font-bold text-slate-400">Estructura optimizada para ingeniería de menú.</CardDescription>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={downloadTemplate}
                        className="rounded-xl border-secondary text-secondary hover:bg-secondary/5 font-black text-[10px] uppercase tracking-widest"
                      >
                        <Download className="mr-2 h-4 w-4" /> Bajar Plantilla
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="px-8 pb-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {[
                        { h: "Categoría", d: "Agrupador (Ej: HAMBURGUESAS)" },
                        { h: "Producto", d: "Nombre del plato (Ej: Sencilla)" },
                        { h: "Descripción", d: "Ingredientes y detalles" },
                        { h: "Precio 1", d: "Monto base (Ej: 18.000,00)" }
                      ].map((item, i) => (
                        <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                          <p className="text-[10px] font-black text-primary uppercase mb-1">{item.h}</p>
                          <p className="text-[11px] font-bold text-slate-400 italic">{item.d}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-[2.5rem] border-slate-100 shadow-xl overflow-hidden">
                  <CardHeader className="p-8 bg-slate-50 border-b">
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter flex items-center gap-3 font-michroma">
                          <FileSpreadsheet className="h-6 w-6 text-primary" />
                          Carga Masiva de Menú
                        </CardTitle>
                        <CardDescription className="text-xs font-bold text-slate-400 mt-1 italic">Sube tu archivo Excel (.xlsx) para inicializar la carta.</CardDescription>
                      </div>
                      <Button 
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-2xl h-14 px-8 bg-slate-900 hover:bg-slate-800 font-black text-[10px] uppercase tracking-widest shadow-xl"
                      >
                        <Upload className="mr-2 h-4 w-4" /> Seleccionar Archivo
                      </Button>
                      <input type="file" className="hidden" ref={fileInputRef} accept=".xlsx, .xls" onChange={handleFileUpload} />
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    {previewData.length === 0 ? (
                      <div className="py-24 flex flex-col items-center justify-center text-center space-y-6">
                        <div className="h-24 w-24 rounded-[2.5rem] bg-slate-100 flex items-center justify-center">
                          <TableIcon className="h-10 w-10 text-slate-300" />
                        </div>
                        <div className="space-y-2">
                          <p className="text-xs font-black uppercase text-slate-400 tracking-widest">Esperando archivo de Excel...</p>
                          <p className="text-[10px] text-slate-300 italic font-bold">Usa la plantilla descargable para mejores resultados.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col lg:flex-row h-[500px]">
                        <div className="flex-1 overflow-auto p-8 border-r border-slate-100">
                          <div className="rounded-2xl border border-slate-100 overflow-hidden">
                            <Table>
                              <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                  {Object.keys(previewData[0]).map(k => (
                                    <TableHead key={k} className="text-[9px] font-black uppercase tracking-widest">{k}</TableHead>
                                  ))}
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {previewData.slice(0, 50).map((row, i) => (
                                  <TableRow key={i} className="hover:bg-slate-50/50">
                                    {Object.values(row).map((v: any, j) => (
                                      <TableCell key={j} className="text-[11px] font-bold text-slate-600">{String(v)}</TableCell>
                                    ))}
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </div>
                        <div className="w-80 bg-slate-50 p-8 space-y-6">
                          <div className="p-4 bg-primary text-white rounded-3xl flex items-start gap-4 shadow-xl">
                            <BrainCircuit className="h-6 w-6 shrink-0 mt-1" />
                            <div className="space-y-1">
                              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Análisis Cero</p>
                              <p className="text-[11px] font-bold italic leading-tight">
                                "He escaneado los datos. Listos para ser inyectados en el motor híbrido."
                              </p>
                            </div>
                          </div>
                          {analyzing ? (
                            <div className="flex flex-col items-center py-10 gap-4 text-center">
                              <Loader2 className="h-8 w-8 animate-spin text-secondary" />
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Cero verificando ROI...</p>
                            </div>
                          ) : analysisResult ? (
                            <div className="space-y-6">
                              <Badge className={cn("w-full justify-center py-3 font-black text-[10px] uppercase rounded-xl tracking-widest", analysisResult.status === 'clean' ? "bg-emerald-500" : "bg-orange-500")}>
                                {analysisResult.status === 'clean' ? "Validación OK" : "Atención Requerida"}
                              </Badge>
                              <div className="bg-white p-6 rounded-2xl border border-slate-100 text-[11px] italic font-bold leading-relaxed shadow-sm text-slate-500">
                                "{analysisResult.summary}"
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center py-10 gap-3 opacity-20 text-center">
                              <BrainCircuit className="h-10 w-10" />
                              <p className="text-[9px] font-black uppercase">IA Cero Lista</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                  {previewData.length > 0 && (
                    <CardFooter className="p-8 bg-slate-50/50 border-t flex justify-between">
                      <Button variant="ghost" onClick={() => { setPreviewData([]); setAnalysisResult(null); }} className="font-black text-[10px] uppercase tracking-widest h-12 rounded-xl">Abortar</Button>
                      <Button 
                        className="bg-primary hover:bg-primary/90 rounded-2xl h-14 px-12 font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-primary/20" 
                        onClick={executeImport} 
                        disabled={importing}
                      >
                        {importing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                        Confirmar Carga de Carta
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="billing">
              <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8">
                <CardHeader className="p-0 pb-8">
                  <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter font-michroma">Parámetros ERP</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tasa Impuesto (%)</Label>
                      <Input 
                        type="number"
                        value={formData.taxRate} 
                        onChange={(e) => setFormData({...formData, taxRate: Number(e.target.value)})}
                        className="h-12 rounded-xl bg-slate-50 border-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Divisa</Label>
                      <Input 
                        value={formData.currency} 
                        onChange={(e) => setFormData({...formData, currency: e.target.value})}
                        className="h-12 rounded-xl bg-slate-50 border-none"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="inventory">
              <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8">
                <CardHeader className="p-0 pb-8">
                  <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter font-michroma">Umbrales de Control</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-6">
                  <div className="flex justify-between items-center p-6 bg-slate-50 rounded-2xl">
                    <div className="space-y-1">
                      <p className="text-xs font-black uppercase text-slate-900">Alerta de Stock Crítico</p>
                      <p className="text-[10px] text-muted-foreground font-bold">Nivel mínimo antes de aviso de la IA.</p>
                    </div>
                    <Input 
                      type="number"
                      className="w-24 text-right font-black h-12 rounded-xl bg-white border-slate-200"
                      value={formData.lowStockThreshold} 
                      onChange={(e) => setFormData({...formData, lowStockThreshold: Number(e.target.value)})}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
