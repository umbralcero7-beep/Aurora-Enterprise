"use client"

import { useState, useRef, useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase, useUser } from '@/firebase';
import { doc, setDoc, collection, addDoc, getDocs, writeBatch, query, where } from 'firebase/firestore';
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
  Info,
  Package,
  Zap,
  ZapOff,
  Trash2,
  AlertTriangle,
  Database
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
  const { user } = useUser();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [aiStatus, setAiStatus] = useState<'active' | 'local'>('local');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supplyInputRef = useRef<HTMLInputElement>(null);

  // Import State
  const [importing, setImporting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [activeImportType, setActiveImportType] = useState<'menu' | 'supplies'>('menu');

  // Maintenance State
  const [cleaning, setCleaning] = useState<string | null>(null);

  useEffect(() => {
    setAiStatus(process.env.NEXT_PUBLIC_GOOGLE_GENAI_API_KEY ? 'active' : 'local');
  }, []);

  const configRef = useMemoFirebase(() => {
    if (!db) return null;
    return doc(db, "config", "general")
  }, [db]);
  
  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);
  const { data: config, isLoading } = useDoc(configRef);

  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = profile?.assignedVenue || (isSuperUser ? 'Matu' : 'Sede Central');
  const isSupport = profile?.role === 'SUPPORT' || isSuperUser;

  const [formData, setFormData] = useState({
    businessName: '',
    taxId: '',
    address: '',
    currency: 'COP',
    taxRate: 15,
    lowStockThreshold: 10,
    defaultInvoiceType: 'Fiscal'
  });

  // Sync form with loaded config
  useEffect(() => {
    if (config) {
      setFormData({
        businessName: config.businessName || '',
        taxId: config.taxId || '',
        address: config.address || '',
        currency: config.currency || 'COP',
        taxRate: config.taxRate || 15,
        lowStockThreshold: config.lowStockThreshold || 10,
        defaultInvoiceType: config.defaultInvoiceType || 'Fiscal'
      });
    }
  }, [config]);

  const handleSave = async () => {
    if (!db || !configRef) return;
    setSaving(true);
    try {
      await setDoc(configRef, formData, { merge: true });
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

  // Funciòn para limpiar colecciones de forma segura
  const clearCollection = async (collectionName: string, title: string) => {
    if (!db || !isSupport) return;
    
    if (!confirm(`¿Estás seguro de que deseas borrar TODO en ${title}? Esta acción no se puede deshacer.`)) {
      return;
    }

    setCleaning(collectionName);
    try {
      const q = query(collection(db, collectionName));
      const snapshot = await getDocs(q);
      
      const batch = writeBatch(db);
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
      
      toast({
        title: "Limpieza Completada",
        description: `La colección ${title} ha sido vaciada con éxito.`,
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error de Limpieza",
        description: "No se pudieron borrar los documentos.",
      });
    } finally {
      setCleaning(null);
    }
  };

  const clearAllTransactionalData = async () => {
    if (!db || !isSupport) return;
    if (!confirm("ADVERTENCIA: Vas a borrar todas las Comandas, Facturas, Domicilios y Notificaciones. ¿Continuar?")) return;

    setCleaning("all-trans");
    try {
      const collections = ["orders", "invoices", "deliveries", "notifications", "expenses", "fiscal_reports"];
      for (const col of collections) {
        const snapshot = await getDocs(query(collection(db, col)));
        const batch = writeBatch(db);
        snapshot.docs.forEach(d => batch.delete(d.ref));
        await batch.commit();
      }
      toast({ title: "Base de Datos Limpia", description: "Todos los registros transaccionales han sido borrados." });
    } catch (e) {
      console.error(e);
    } finally {
      setCleaning(null);
    }
  };

  const downloadTemplate = (type: 'menu' | 'supplies') => {
    const templateData = type === 'menu' ? [
      { 
        Categoría: "HAMBURGUESAS", 
        Producto: "Sencilla", 
        Descripción: "Lechuga, Tomate, Cebolla, Papa fosforo, Carne artesanal, Queso y Tocineta", 
        "Precio 1": "18.000,00",
      }
    ] : [
      { 
        Insumo: "Carne de Res Molida", 
        SKU: "RES-001", 
        Unidad: "Kg", 
        Costo: "25.000",
        Stock: "50"
      }
    ];

    const ws = XLSX.utils.book_new();
    const wsSheet = XLSX.utils.json_to_sheet(templateData);
    XLSX.utils.book_append_sheet(ws, wsSheet, type === 'menu' ? "Carta Aurora" : "Insumos ERP");
    XLSX.writeFile(ws, type === 'menu' ? "Plantilla_Carta_Aurora.xlsx" : "Plantilla_Insumos_ERP.xlsx");
    
    toast({
      title: "Plantilla Descargada",
      description: "Usa este archivo como base para cargar tus activos.",
    });
  };

  const cleanPrice = (val: any) => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    let cleaned = String(val).replace(/[$\s]/g, '');
    if (cleaned.includes(',') && cleaned.includes('.')) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else if (cleaned.includes(',')) {
      const parts = cleaned.split(',');
      cleaned = parts[1].length === 2 ? cleaned.replace(',', '.') : cleaned.replace(',', '');
    } else if (cleaned.includes('.')) {
      const parts = cleaned.split('.');
      if (parts[parts.length - 1].length === 3) cleaned = cleaned.replace(/\./g, '');
    }
    return parseFloat(cleaned) || 0;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'menu' | 'supplies') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setActiveImportType(type);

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
    if (!db || previewData.length === 0 || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Acción Bloqueada", description: "No se detectó una sede autorizada para cargar datos." });
      return;
    }
    setImporting(true);
    
    try {
      const collectionName = activeImportType === 'menu' ? "menu" : "supplies";
      const colRef = collection(db, collectionName);
      
      for (const item of previewData) {
        const dataToSave = activeImportType === 'menu' ? {
          name: item.Producto || item.Nombre || "Sin nombre",
          description: item.Descripción || item.description || "",
          price: cleanPrice(item["Precio 1"] || item.Precio || 0),
          category: item.Categoría || item.Categoria || "General",
          available: true,
          imageUrl: item.Imagen || "",
          businessId: effectiveBusinessId,
          venueId: effectiveBusinessId,
          assignedVenue: effectiveVenueName,
          createdAt: new Date().toISOString(),
        } : {
          name: item.Insumo || item.name || "Insumo sin nombre",
          sku: item.SKU || item.sku || `SKU-${Math.random().toString(36).substring(7).toUpperCase()}`,
          unit: item.Unidad || item.unit || "Unid",
          price: cleanPrice(item.Costo || item.price || 0),
          stock: parseFloat(item.Stock || item.stock || 0),
          businessId: effectiveBusinessId,
          venueId: effectiveBusinessId,
          assignedVenue: effectiveVenueName,
          createdAt: new Date().toISOString(),
        };
        await addDoc(colRef, dataToSave);
      }
      
      toast({ 
        title: "Importación Finalizada", 
        description: `Se han cargado ${previewData.length} registros para ${effectiveVenueName}.` 
      });
      setPreviewData([]);
      setAnalysisResult(null);
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Error", description: "No se pudo completar la importación." });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (supplyInputRef.current) supplyInputRef.current.value = "";
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-[1400px] mx-auto bg-white min-h-full font-body">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter flex items-center gap-3">
            <Settings className="h-7 w-7 text-primary" />
            Configuración • {effectiveVenueName}
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Administración Global V3.0 • Sede Sincronizada</p>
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
              <Button variant="ghost" className="w-full justify-start gap-4 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50" asChild>
                <Link href="/settings/users">
                  <Users className="h-4 w-4 text-primary" />
                  Gestión de Personal
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-4 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50" asChild>
                <Link href="/settings/profile">
                  <UserCircle className="h-4 w-4 text-primary" />
                  Mi Perfil Aurora
                </Link>
              </Button>
            </CardContent>
          </Card>
          
          <div className="p-6 bg-slate-900 rounded-[2rem] text-white space-y-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h4 className="text-[10px] font-black uppercase tracking-widest">Estatus de Núcleo</h4>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Conexión IA</span>
                <Badge variant="outline" className={cn("text-[8px] font-black uppercase px-2 py-0.5 rounded-full border-none", aiStatus === 'active' ? "bg-emerald-500/10 text-emerald-400" : "bg-orange-500/10 text-orange-400")}>
                  {aiStatus === 'active' ? <><Zap className="h-2 w-2 mr-1 inline" /> Sincronizada</> : <><ZapOff className="h-2 w-2 mr-1 inline" /> Local</>}
                </Badge>
              </div>
              <p className="text-[10px] text-slate-400 font-bold italic leading-relaxed">
                {aiStatus === 'active' 
                  ? "Cero tiene acceso total a los modelos de Google Gemini 2.0."
                  : "Cero está operando con el motor de respaldo local por seguridad."}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue="import" className="w-full space-y-10">
            <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-14 w-full grid grid-cols-5 border border-slate-100">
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
                <Upload className="mr-2 h-4 w-4" /> Importar
              </TabsTrigger>
              {isSupport && (
                <TabsTrigger value="maintenance" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-destructive data-[state=active]:text-white shadow-lg">
                  <Database className="mr-2 h-4 w-4" /> Limpieza
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="business">
              <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8">
                <CardHeader className="p-0 pb-8">
                  <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Datos Legales</CardTitle>
                  <CardDescription className="text-xs font-black text-slate-400 uppercase tracking-widest">Información del establecimiento para facturación fiscal en {effectiveVenueName}.</CardDescription>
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

            <TabsContent value="import" className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="rounded-[2rem] border-slate-100 shadow-xl p-8 bg-white group hover:border-primary/20 transition-all">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10 group-hover:bg-primary group-hover:text-white transition-all">
                      <TableIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-tighter">Cargar Carta para {effectiveVenueName}</h3>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Platos, precios y categorías</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" size="sm" onClick={() => downloadTemplate('menu')} className="flex-1 rounded-xl h-10 font-black text-[10px] uppercase tracking-widest">Plantilla</Button>
                    <Button size="sm" onClick={() => fileInputRef.current?.click()} className="flex-1 bg-primary hover:bg-primary/90 rounded-xl h-10 font-black text-[9px] uppercase tracking-widest">Subir Excel</Button>
                    <input type="file" className="hidden" ref={fileInputRef} accept=".xlsx, .xls" onChange={(e) => handleFileUpload(e, 'menu')} />
                  </div>
                </Card>

                <Card className="rounded-[2rem] border-slate-100 shadow-xl p-8 bg-white group hover:border-secondary/20 transition-all">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-12 w-12 rounded-2xl bg-secondary/5 flex items-center justify-center border border-secondary/10 group-hover:bg-secondary group-hover:text-white transition-all">
                      <Package className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-tighter">Cargar Insumos para {effectiveVenueName}</h3>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Materia prima y costos</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" size="sm" onClick={() => downloadTemplate('supplies')} className="flex-1 rounded-xl h-10 font-black text-[9px] uppercase tracking-widest">Plantilla</Button>
                    <Button size="sm" onClick={() => supplyInputRef.current?.click()} className="flex-1 bg-secondary hover:bg-secondary/90 rounded-xl h-10 font-black text-[9px] uppercase tracking-widest">Subir Excel</Button>
                    <input type="file" className="hidden" ref={supplyInputRef} accept=".xlsx, .xls" onChange={(e) => handleFileUpload(e, 'supplies')} />
                  </div>
                </Card>
              </div>

              {previewData.length > 0 && (
                <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
                  <CardHeader className="p-8 bg-slate-50 border-b flex flex-row justify-between items-center">
                    <div>
                      <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter flex items-center gap-3">
                        <FileSpreadsheet className="h-6 w-6 text-primary" />
                        Vista Previa: {activeImportType === 'menu' ? 'Carta' : 'ERP'} • {effectiveVenueName}
                      </CardTitle>
                      <CardDescription className="text-xs font-black text-slate-400 mt-1 italic uppercase tracking-widest">Validación de registros detectados para esta sede.</CardDescription>
                    </div>
                    <Badge className={cn("py-2 px-6 font-black text-[10px] uppercase rounded-full tracking-widest shadow-lg", activeImportType === 'menu' ? "bg-primary" : "bg-secondary")}>
                      {previewData.length} REGISTROS
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="flex flex-col lg:flex-row h-[450px]">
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
                                    <TableCell key={j} className="text-[11px] font-black text-slate-600 uppercase tracking-tight">{String(v)}</TableCell>
                                  ))}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                      <div className="w-80 bg-slate-50 p-8 space-y-6">
                        <div className="p-4 bg-slate-900 text-white rounded-3xl flex items-start gap-4 shadow-xl">
                          <BrainCircuit className="h-6 w-6 shrink-0 mt-1 text-primary" />
                          <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Análisis Cero</p>
                            <p className="text-[11px] font-black italic uppercase tracking-tight leading-tight">
                              "He auditado los campos para {effectiveVenueName}. Los datos están listos para la inyección multi-sede."
                            </p>
                          </div>
                        </div>
                        {analyzing ? (
                          <div className="flex flex-col items-center py-10 gap-4 text-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Cero verificando ROI...</p>
                          </div>
                        ) : analysisResult ? (
                          <div className="space-y-6">
                            <Badge className={cn("w-full justify-center py-3 font-black text-[10px] uppercase rounded-xl tracking-widest", analysisResult.status === 'clean' ? "bg-emerald-500" : "bg-orange-500")}>
                              {analysisResult.status === 'clean' ? "Validación OK" : "Atención Requerida"}
                            </Badge>
                            <div className="bg-white p-6 rounded-2xl border border-slate-100 text-[11px] italic font-black uppercase tracking-tight leading-relaxed shadow-sm text-slate-500">
                              "{analysisResult.summary}"
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="p-8 bg-slate-50/50 border-t flex justify-between">
                    <Button variant="ghost" onClick={() => { setPreviewData([]); setAnalysisResult(null); }} className="font-black text-[10px] uppercase tracking-widest h-12 rounded-xl">Abortar</Button>
                    <Button 
                      className={cn("rounded-2xl h-14 px-12 font-black text-[10px] uppercase tracking-widest shadow-2xl transition-all", activeImportType === 'menu' ? "bg-primary hover:bg-primary/90 shadow-primary/20" : "bg-secondary hover:bg-secondary/90 shadow-secondary/20")} 
                      onClick={executeImport} 
                      disabled={importing}
                    >
                      {importing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                      Inyectar a {effectiveVenueName}
                    </Button>
                  </CardFooter>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="maintenance">
              <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8 border-destructive/20 bg-destructive/5">
                <CardHeader className="p-0 pb-8">
                  <div className="flex items-center gap-4">
                    <AlertTriangle className="h-8 w-8 text-destructive" />
                    <div>
                      <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tighter">Zona de Peligro: Limpieza</CardTitle>
                      <CardDescription className="text-xs font-bold text-destructive uppercase tracking-widest">Estas acciones son irreversibles. Purgan las colecciones de la base de datos.</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-6 rounded-3xl border-none shadow-sm bg-white">
                      <h4 className="text-sm font-black uppercase text-slate-900 mb-2">Transacciones</h4>
                      <p className="text-[10px] text-slate-400 font-bold mb-6 uppercase">Borrar todas las Comandas, Facturas, Domicilios y Notificaciones.</p>
                      <Button 
                        variant="destructive" 
                        className="w-full h-12 rounded-xl font-black text-[10px] uppercase tracking-widest"
                        onClick={clearAllTransactionalData}
                        disabled={cleaning === "all-trans"}
                      >
                        {cleaning === "all-trans" ? <Loader2 className="animate-spin h-4 w-4" /> : <Trash2 className="mr-2 h-4 w-4" />}
                        Borrar Todo el Historial
                      </Button>
                    </Card>

                    <Card className="p-6 rounded-3xl border-none shadow-sm bg-white">
                      <h4 className="text-sm font-black uppercase text-slate-900 mb-2">Catálogo e Insumos</h4>
                      <p className="text-[10px] text-slate-400 font-bold mb-6 uppercase">Borrar la Carta de Platos y la lista de Insumos (Materia Prima).</p>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          className="flex-1 h-12 rounded-xl border-destructive text-destructive font-black text-[10px] uppercase tracking-widest"
                          onClick={() => clearCollection("menu", "La Carta")}
                          disabled={!!cleaning}
                        >
                          Borrar Carta
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 h-12 rounded-xl border-destructive text-destructive font-black text-[10px] uppercase tracking-widest"
                          onClick={() => clearCollection("supplies", "Insumos")}
                          disabled={!!cleaning}
                        >
                          Borrar ERP
                        </Button>
                      </div>
                    </Card>

                    <Card className="p-6 rounded-3xl border-none shadow-sm bg-white">
                      <h4 className="text-sm font-black uppercase text-slate-900 mb-2">Base de Clientes</h4>
                      <p className="text-[10px] text-slate-400 font-bold mb-6 uppercase">Borrar toda la base de datos del CRM (Clientes).</p>
                      <Button 
                        variant="destructive" 
                        className="w-full h-12 rounded-xl font-black text-[10px] uppercase tracking-widest bg-orange-600 hover:bg-orange-700"
                        onClick={() => clearCollection("customers", "Clientes CRM")}
                        disabled={cleaning === "customers"}
                      >
                        {cleaning === "customers" ? <Loader2 className="animate-spin h-4 w-4" /> : <Trash2 className="mr-2 h-4 w-4" />}
                        Purgar CRM
                      </Button>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="billing">
              <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8">
                <CardHeader className="p-0 pb-8">
                  <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Parámetros Operativos • {effectiveVenueName}</CardTitle>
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
                  <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Umbrales de Control • {effectiveVenueName}</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-6">
                  <div className="flex justify-between items-center p-6 bg-slate-50 rounded-2xl">
                    <div className="space-y-1">
                      <p className="text-xs font-black uppercase text-slate-900">Alerta de Stock Crítico</p>
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Nivel mínimo antes de aviso de la IA.</p>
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
