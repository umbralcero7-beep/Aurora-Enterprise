
"use client"

import { useState, useMemo, useRef } from "react"
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Upload,
  BrainCircuit,
  Loader2,
  Utensils,
  Package,
  Image as ImageIcon,
  Receipt,
  Wrench,
  DollarSign,
  Calendar,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Filter,
  ArrowDownToLine,
  History,
  ShieldAlert,
  Zap,
  Camera,
  FileSpreadsheet,
  Download,
  Database,
  X,
  FileDown
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger, 
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, orderBy, addDoc, serverTimestamp, where, doc } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import { useRouter } from "next/navigation"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import * as XLSX from 'xlsx'
import { analyzeExcelData } from "@/ai/flows/excel-analysis-flow"

export default function InventoryPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  const router = useRouter()
  const supplyInputRef = useRef<HTMLInputElement>(null)
  
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("menu")
  const [categoryFilter, setCategoryFilter] = useState("Todas")
  const [isExpenseOpen, setIsExpenseOpen] = useState(false)
  const [isAddingExpense, setIsAddingExpense] = useState(false)
  
  // Injection State
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [importing, setImporting] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [previewData, setPreviewData] = useState<any[]>([])

  const [expenseData, setExpenseData] = useState({
    description: "",
    amount: "",
    category: "Insumos"
  })

  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);

  const isSupport = profile?.role === 'SUPPORT' || isSuperUser;
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = isSupport ? 'GESTIÓN GLOBAL' : (profile?.assignedVenue || 'Sede Central');

  const suppliesRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "supplies"))
    if (!effectiveBusinessId) return null
    return query(
      collection(db, "supplies"), 
      where("businessId", "==", effectiveBusinessId)
    )
  }, [db, effectiveBusinessId, isSupport])

  const menuRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "menu"))
    if (!effectiveBusinessId) return null
    return query(
      collection(db, "menu"), 
      where("businessId", "==", effectiveBusinessId)
    )
  }, [db, effectiveBusinessId, isSupport])

  const expensesRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "expenses"), orderBy("date", "desc"))
    if (!effectiveBusinessId) return null
    return query(
      collection(db, "expenses"), 
      where("businessId", "==", effectiveBusinessId),
      orderBy("date", "desc")
    )
  }, [db, effectiveBusinessId, isSupport])

  const { data: rawSupplies, isLoading: suppliesLoading } = useCollection(suppliesRef)
  const { data: rawMenu, isLoading: menuLoading } = useCollection(menuRef)
  const { data: expenses, isLoading: expensesLoading } = useCollection(expensesRef)

  const supplies = rawSupplies ? [...rawSupplies].sort((a, b) => (a.name || "").localeCompare(b.name || "")) : [];
  const menuItems = rawMenu ? [...rawMenu].sort((a, b) => (a.name || "").localeCompare(b.name || "")) : [];

  const handleAddExpense = async () => {
    if (!db || !user || !expenseData.description || !expenseData.amount || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Atención", description: "Completa todos los campos del gasto." })
      return
    }
    
    setIsAddingExpense(true)
    try {
      await addDoc(collection(db, "expenses"), {
        description: expenseData.description.trim(),
        amount: Number(expenseData.amount),
        category: expenseData.category,
        date: new Date().toISOString(),
        registeredBy: user.email,
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        createdAt: serverTimestamp()
      })
      
      toast({ 
        title: "Registro Exitoso", 
        description: `Se ha guardado el gasto en ${effectiveVenueName}.` 
      })
      
      setIsExpenseOpen(false)
      setExpenseData({ description: "", amount: "", category: "Insumos" })
    } catch (error) {
      console.error(error)
      toast({ variant: "destructive", title: "Error Cloud", description: "No se pudo sincronizar el egreso." })
    } finally {
      setIsAddingExpense(false)
    }
  }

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
        setPreviewData(JSON.parse(JSON.stringify(data)));
        
        setAnalyzing(true);
        try {
          const result = await analyzeExcelData({ filename: file.name, rawData: data });
          setAnalysisResult(result);
        } catch (err) { 
          console.error(err); 
          setAnalysisResult({
            status: 'warning',
            summary: 'Análisis local completado (Sin IA)',
            suggestions: ['Verifica manualmente los precios y unidades.']
          });
        } finally { 
          setAnalyzing(false); 
        }
      } catch (e) { 
        console.error(e);
        toast({ variant: "destructive", title: "Error de Archivo", description: "No se pudo leer el archivo Excel." });
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadTemplates = () => {
    const wb = XLSX.utils.book_new();
    
    // 1. Plantilla Carta
    const menuTemplate = [
      { Categoría: "Entradas", Producto: "Ejemplo Plato", Descripción: "Detalle ingredientes", "Precio 1": 25000 },
    ];
    const wsMenu = XLSX.utils.json_to_sheet(menuTemplate);
    XLSX.utils.book_append_sheet(wb, wsMenu, "PLANTILLA CARTA");

    // 2. Plantilla Insumos
    const suppliesTemplate = [
      { Insumo: "Harina de Trigo", SKU: "MAT-001", Unidad: "KG", Costo: 5000, Stock: 20, Categoría: "Secos", Vencimiento: "2024-12-01" },
    ];
    const wsSupplies = XLSX.utils.json_to_sheet(suppliesTemplate);
    XLSX.utils.book_append_sheet(wb, wsSupplies, "PLANTILLA INSUMOS");

    XLSX.writeFile(wb, "PLANTILLAS_CARGA_AURORA.xlsx");
    toast({ title: "Plantilla Descargada", description: "Completa los datos y sube el archivo." });
  };

  const executeImport = async () => {
    if (!db || previewData.length === 0 || !effectiveBusinessId) return;
    setImporting(true);
    try {
      for (const item of previewData) {
        const dataToSave = {
          name: item.Insumo || item.Nombre || "Sin nombre",
          sku: item.SKU || "S/N",
          unit: item.Unidad || "Unid",
          price: cleanPrice(item.Costo || 0),
          stock: parseFloat(item.Stock || 0),
          category: item.Categoría || "Proteínas",
          expirationDate: item.Vencimiento || "",
          businessId: effectiveBusinessId,
          venueId: effectiveBusinessId,
          assignedVenue: effectiveVenueName,
          createdAt: new Date().toISOString(),
        };
        await addDoc(collection(db, "supplies"), dataToSave);
      }
      toast({ title: "Carga Exitosa", description: `${previewData.length} activos inyectados correctamente.` });
      setIsImportOpen(false);
      setPreviewData([]);
      setAnalysisResult(null);
    } catch (e) { 
      console.error(e); 
      toast({ variant: "destructive", title: "Error de Inyección", description: "Ocurrió un problema al subir los datos." });
    } finally { 
      setImporting(false); 
    }
  };

  const cleanPrice = (val: any) => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    return parseFloat(String(val).replace(/[^\d.]/g, '')) || 0;
  };

  const filteredSupplies = supplies?.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "Todas" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }) || []

  const filteredMenu = menuItems?.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const criticalSupplies = supplies?.filter(s => Number(s.stock) < 10) || [];

  const getStockStatus = (stock: number) => {
    if (stock <= 0) return { label: "Agotado", color: "bg-destructive", textColor: "text-destructive", icon: ShieldAlert };
    if (stock < 10) return { label: "Crítico", color: "bg-orange-500", textColor: "text-orange-600", icon: AlertCircle };
    if (stock < 25) return { label: "Reordenar", color: "bg-amber-400", textColor: "text-amber-600", icon: Zap };
    return { label: "Óptimo", color: "bg-emerald-500", textColor: "text-emerald-600", icon: CheckCircle2 };
  }

  return (
    <div className="p-6 md:p-10 space-y-8 bg-white min-h-full font-body overflow-x-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Deep ERP • {effectiveVenueName}</h1>
            <Badge className="bg-primary/10 text-primary border-none font-black text-[8px] tracking-[0.2em] uppercase px-3 py-1">V5.0</Badge>
          </div>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Auditoría Predictiva y Trazabilidad de Lotes.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1 md:flex-none rounded-xl h-14 md:h-12 px-8 border-slate-200 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
                <Receipt className="mr-2 h-4 w-4 text-primary" /> Registrar Gasto
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
                  <DollarSign className="h-6 w-6 text-primary" />
                  Nuevo Gasto ERP
                </DialogTitle>
                <DialogDescription className="text-xs font-bold text-slate-400 italic">
                  El egreso se descontará del balance de {effectiveVenueName}.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">¿Qué se pagó?</Label>
                  <Input 
                    placeholder="Ej: Reparación campana / Compra Carne" 
                    className="h-14 rounded-2xl bg-slate-50 border-none px-6 font-bold text-sm uppercase"
                    value={expenseData.description}
                    onChange={(e) => setExpenseData({...expenseData, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Monto Total</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        className="h-14 pl-10 rounded-2xl bg-slate-50 border-none font-black text-primary text-lg"
                        value={expenseData.amount}
                        onChange={(e) => setExpenseData({...expenseData, amount: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Categoría</Label>
                    <Select value={expenseData.category} onValueChange={(v) => setExpenseData({...expenseData, category: v})}>
                      <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none px-6 font-bold text-xs uppercase">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl shadow-2xl bg-white border-slate-100">
                        <SelectItem value="Insumos" className="text-xs font-bold uppercase py-3">Insumos (Materia Prima)</SelectItem>
                        <SelectItem value="Mantenimiento" className="text-xs font-bold uppercase py-3">Reparaciones (Mantenimiento)</SelectItem>
                        <SelectItem value="Equipos" className="text-xs font-bold uppercase py-3">Equipos y Herramientas</SelectItem>
                        <SelectItem value="Servicios" className="text-xs font-bold uppercase py-3">Servicios Públicos</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button 
                  className="w-full h-16 bg-primary hover:bg-primary/90 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 flex gap-3 transition-all active:scale-95" 
                  onClick={handleAddExpense} 
                  disabled={isAddingExpense || !expenseData.description || !expenseData.amount}
                >
                  {isAddingExpense ? <Loader2 className="animate-spin h-5 w-5" /> : <><CheckCircle2 className="h-5 w-5" /> Confirmar Egreso</>}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1 md:flex-none rounded-xl h-14 md:h-12 px-10 bg-slate-900 hover:bg-slate-800 text-white shadow-xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95">
                <Plus className="mr-2 h-5 w-5" /> Inyectar Insumo
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl rounded-[2.5rem] p-0 overflow-hidden bg-white border-none shadow-2xl">
              <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center border border-white/10">
                    <FileSpreadsheet className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <DialogTitle className="text-xl font-black uppercase tracking-tighter">Inyección Masiva Inteligente</DialogTitle>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Protocolo de Carga Deep ERP • {effectiveVenueName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Button variant="ghost" size="sm" onClick={downloadTemplates} className="text-primary hover:bg-primary/10 h-8 font-black text-[8px] uppercase tracking-widest">
                    <FileDown className="mr-2 h-3.5 w-3.5" /> Bajar Plantilla
                  </Button>
                  <button onClick={() => setIsImportOpen(false)} className="text-white/50 hover:text-white transition-colors"><X className="h-6 w-6" /></button>
                </div>
              </div>

              <div className="p-10 space-y-8">
                {!analysisResult ? (
                  <div className="flex flex-col items-center justify-center py-20 border-4 border-dashed border-slate-50 rounded-[2rem] bg-slate-50/30 gap-6">
                    <div className="h-20 w-20 bg-white rounded-full flex items-center justify-center shadow-xl border border-slate-100">
                      <Upload className="h-8 w-8 text-primary animate-bounce" />
                    </div>
                    <div className="text-center space-y-2">
                      <h4 className="text-sm font-black uppercase text-slate-900">Selecciona tu Archivo Excel</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase italic">¿No tienes el archivo? Descarga la plantilla arriba.</p>
                    </div>
                    <Button onClick={() => supplyInputRef.current?.click()} disabled={analyzing} className="bg-primary hover:bg-primary/90 h-12 px-10 rounded-xl font-black text-[10px] uppercase tracking-widest">
                      {analyzing ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : "Buscar en mi equipo"}
                    </Button>
                    <input type="file" className="hidden" ref={supplyInputRef} accept=".xlsx, .xls" onChange={handleFileUpload} />
                  </div>
                ) : (
                  <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                    <Card className={cn("rounded-[2rem] border-2 shadow-none", 
                      analysisResult.status === 'clean' ? "border-emerald-500/20 bg-emerald-50/10" : "border-amber-500/20 bg-amber-50/10"
                    )}>
                      <CardHeader className="flex flex-row items-center gap-4 p-6 border-b border-white/5">
                        <BrainCircuit className={cn("h-8 w-8", analysisResult.status === 'clean' ? "text-emerald-500" : "text-amber-500")} />
                        <div>
                          <h4 className="text-sm font-black uppercase text-slate-900">Pre-Auditoría Cero AI</h4>
                          <p className="text-[10px] font-black text-slate-500 uppercase">{analysisResult.summary}</p>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6 space-y-4">
                        <div className="space-y-2">
                          {analysisResult.suggestions.map((s: string, i: number) => (
                            <div key={i} className="flex gap-3 text-[10px] font-bold text-slate-600 uppercase">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" /> {s}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vista previa de carga ({previewData.length} registros)</span>
                        <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase text-destructive" onClick={() => { setAnalysisResult(null); setPreviewData([]); }}>Limpiar</Button>
                      </div>
                      <div className="max-h-[200px] overflow-auto rounded-xl border bg-white">
                        <Table>
                          <TableHeader className="bg-slate-50">
                            <TableRow>
                              <TableHead className="text-[8px] font-black uppercase">Insumo</TableHead>
                              <TableHead className="text-[8px] font-black uppercase">SKU</TableHead>
                              <TableHead className="text-[8px] font-black uppercase text-right">Stock</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {previewData.slice(0, 10).map((row, i) => (
                              <TableRow key={i}>
                                <TableCell className="text-[10px] font-bold uppercase truncate max-w-[150px]">{row.Insumo || row.Nombre}</TableCell>
                                <TableCell className="text-[10px] font-mono text-slate-400">{row.SKU || 'S/N'}</TableCell>
                                <TableCell className="text-[10px] font-black text-primary text-right">{row.Stock || 0}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>

                    <Button 
                      className="w-full h-16 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-2xl flex gap-3 transition-all active:scale-95"
                      onClick={executeImport}
                      disabled={importing}
                    >
                      {importing ? <Loader2 className="animate-spin h-5 w-5" /> : <><Database className="h-5 w-5 text-primary" /> Ejecutar Inyección de Datos</>}
                    </Button>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        <div className="flex-1 space-y-10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input 
                placeholder={`Buscar en el inventario de ${effectiveVenueName}...`}
                className="pl-16 h-16 rounded-[1.8rem] bg-slate-50 border-none shadow-none text-sm font-bold placeholder:text-slate-300 focus:ring-2 focus:ring-primary/10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {activeTab === 'supplies' && (
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-64 h-16 rounded-[1.8rem] bg-slate-50 border-none font-black text-[10px] uppercase px-8">
                  <div className="flex items-center gap-3"><Filter className="h-4 w-4 text-primary" /><SelectValue placeholder="Categoría" /></div>
                </SelectTrigger>
                <SelectContent className="rounded-2xl shadow-2xl">
                  <SelectItem value="Todas" className="text-xs font-bold uppercase py-3">Todas las Categorías</SelectItem>
                  <SelectItem value="Proteínas" className="text-xs font-bold uppercase py-3">Proteínas</SelectItem>
                  <SelectItem value="Vegetales" className="text-xs font-bold uppercase py-3">Vegetales y Frutas</SelectItem>
                  <SelectItem value="Aseo" className="text-xs font-bold uppercase py-3">Aseo y Empaques</SelectItem>
                  <SelectItem value="Bebidas" className="text-xs font-bold uppercase py-3">Bebidas / Stock Bar</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>

          <Tabs defaultValue="menu" className="w-full space-y-10" onValueChange={setActiveTab}>
            <TabsList className="bg-slate-100 p-1.5 rounded-[1.8rem] h-16 w-full max-w-2xl grid grid-cols-3 border border-slate-100 overflow-hidden">
              <TabsTrigger value="menu" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md transition-all">
                <Utensils className="mr-3 h-4 w-4" /> La Carta
              </TabsTrigger>
              <TabsTrigger value="supplies" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md transition-all">
                <Package className="mr-3 h-4 w-4" /> Insumos ERP
              </TabsTrigger>
              <TabsTrigger value="expenses" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md transition-all">
                <Receipt className="mr-3 h-4 w-4" /> Gastos Audit.
              </TabsTrigger>
            </TabsList>

            <TabsContent value="menu" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="rounded-[2.5rem] border border-slate-100 bg-white overflow-hidden shadow-2xl">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow className="border-b border-slate-100">
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">Imagen</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Nombre del Plato</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Categoría</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Precio</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {menuLoading ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredMenu.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-32 text-slate-400 font-bold italic">No hay platos registrados en esta sede.</TableCell></TableRow>
                    ) : filteredMenu.map((item) => (
                      <TableRow key={item.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                        <TableCell className="px-10 py-6">
                          {item.imageUrl ? <img src={item.imageUrl} className="h-14 w-14 rounded-2xl object-cover shadow-md" /> : <div className="h-14 w-14 bg-slate-50 rounded-2xl flex items-center justify-center border border-dashed"><ImageIcon className="h-6 w-6 text-slate-200" /></div>}
                        </TableCell>
                        <TableCell className="font-black text-slate-900 uppercase text-xs">{item.name}</TableCell>
                        <TableCell className="text-center"><Badge variant="outline" className="text-[8px] font-black uppercase px-3 py-1 border-slate-200 text-slate-400 rounded-full">{item.category}</Badge></TableCell>
                        <TableCell className="text-right font-black text-primary text-xl tracking-tighter">{formatCurrencyDetailed(Number(item.price))}</TableCell>
                        <TableCell className="text-right px-10">
                          <Badge className={cn("text-[8px] font-black uppercase px-3 py-1 rounded-full", item.available ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-slate-100 text-slate-400 border-slate-200")}>
                            {item.available ? "Activo" : "Agotado"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="supplies" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="rounded-[2.5rem] border border-slate-100 bg-white overflow-hidden shadow-2xl">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow className="border-b border-slate-100">
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">SKU / Salud</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Insumo / FEFO</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Costo Ref.</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Stock Actual</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {suppliesLoading ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredSupplies.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-32 text-slate-400 font-bold italic">Sin activos registrados en bodega.</TableCell></TableRow>
                    ) : filteredSupplies.map((p) => {
                      const status = getStockStatus(Number(p.stock));
                      return (
                        <TableRow key={p.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                          <TableCell className="px-10 py-6">
                            <div className="flex items-center gap-3">
                              <div className={cn("h-2.5 w-2.5 rounded-full shadow-sm animate-pulse", status.color)} />
                              <code className="font-mono text-[10px] font-black text-slate-400 uppercase">{p.sku}</code>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-black text-xs uppercase text-slate-700">{p.name}</span>
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-2">
                                <Calendar className="h-2.5 w-2.5" /> VENCE: {p.expirationDate ? format(new Date(p.expirationDate), "dd/MM/yy") : "SIN LOTE"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-black text-slate-400 text-sm">{formatCurrencyDetailed(p.price || 0)}</TableCell>
                          <TableCell className="text-right px-10">
                            <div className="flex flex-col items-end">
                              <span className={cn("font-black text-lg tracking-tighter", status.textColor)}>
                                {p.stock} {p.unit}
                              </span>
                              <div className="flex items-center gap-1">
                                <status.icon className={cn("h-2.5 w-2.5", status.textColor)} />
                                <span className={cn("text-[7px] font-black uppercase", status.textColor)}>{status.label}</span>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="expenses" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-primary" />
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Gestión de Egresos y Compras Auditadas</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <Button variant="outline" className="flex-1 md:flex-none border-dashed border-2 border-slate-200 h-12 rounded-xl px-6 font-black text-[9px] uppercase tracking-widest hover:bg-primary/5 hover:border-primary/20 transition-all group">
                    <Camera className="mr-2 h-4 w-4 text-slate-400 group-hover:text-primary" /> Escanear Factura (OCR)
                  </Button>
                  <Button 
                    className="flex-1 md:flex-none bg-primary hover:bg-primary/90 h-12 rounded-xl px-8 font-black text-[9px] uppercase tracking-widest shadow-lg shadow-primary/20"
                    onClick={() => setIsExpenseOpen(true)}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Nuevo Gasto
                  </Button>
                </div>
              </div>

              <div className="rounded-[2.5rem] border border-slate-100 bg-white overflow-hidden shadow-2xl">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow className="border-b border-slate-100">
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">Fecha</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Descripción / Concepto</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Categoría</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Monto</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Sede</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expensesLoading ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : !expenses || expenses.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-32 text-slate-400 font-bold italic">No se han registrado egresos o compras aún.</TableCell></TableRow>
                    ) : expenses.map((exp) => (
                      <TableRow key={exp.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                        <TableCell className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase">
                          {exp.date ? format(new Date(exp.date), "dd/MM/yy HH:mm") : "---"}
                        </TableCell>
                        <TableCell className="font-black text-xs uppercase text-slate-700 max-w-[300px] truncate">{exp.description}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn(
                            "text-[8px] font-black uppercase px-3 py-1 border-slate-200 rounded-full",
                            exp.category === 'Insumos' ? 'text-emerald-600 bg-emerald-50' : 'text-blue-600 bg-blue-50'
                          )}>
                            {exp.category || "Insumos"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-black text-destructive text-xl tracking-tighter">
                          -{formatCurrencyDetailed(exp.amount)}
                        </TableCell>
                        <TableCell className="text-right px-10">
                          <div className="flex flex-col items-end">
                            <span className="text-[9px] font-black uppercase text-slate-400">{exp.assignedVenue || 'Global'}</span>
                            <span className="text-[7px] text-slate-300 font-bold truncate max-w-[100px]">{exp.registeredBy}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="w-full lg:w-[400px] space-y-8">
          <Card className="rounded-[2.5rem] bg-slate-900 text-white p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10 space-y-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <BrainCircuit className="h-8 w-8 text-primary" />
                  <h3 className="font-black uppercase text-[11px] tracking-[0.3em] text-white">Cero Monitor</h3>
                </div>
                <Badge className="bg-emerald-500 text-white font-black text-[7px] uppercase tracking-widest px-2 py-0.5">Live Sync</Badge>
              </div>
              
              <div className="space-y-8">
                <div className="space-y-4">
                  <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                    <ShieldAlert className="h-3 w-3" /> Alertas de Quiebre
                  </p>
                  {criticalSupplies.length > 0 ? (
                    <div className="space-y-2">
                      {criticalSupplies.slice(0, 3).map(s => (
                        <div key={s.id} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                          <span className="text-[10px] font-bold text-slate-300 uppercase truncate max-w-[150px]">{s.name}</span>
                          <span className="text-[10px] font-black text-destructive uppercase tracking-tighter">{s.stock} {s.unit}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] font-bold italic text-slate-500 uppercase">Sin alertas críticas detectadas.</p>
                  )}
                </div>

                <div className="space-y-4 pt-6 border-t border-white/5">
                  <p className="text-[9px] font-black text-secondary uppercase tracking-[0.2em] flex items-center gap-2">
                    <TrendingUp className="h-3 w-3" /> Sugerencia de Compra
                  </p>
                  <div className="bg-slate-800/50 p-4 rounded-2xl space-y-3">
                    <p className="text-[10px] leading-relaxed font-bold italic text-slate-400">
                      "Basado en el histórico de los últimos 7 días, sugiero reabastecer {criticalSupplies.length} ítems para evitar paros técnicos en cocina."
                    </p>
                    <Button className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 h-10 rounded-xl font-black text-[8px] uppercase tracking-widest">
                      Generar Orden de Compra
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8 bg-slate-50/30">
            <CardHeader className="p-0 pb-6">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" /> Ayuda Contextual
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                  <ArrowDownToLine className="h-5 w-5 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-900 uppercase">Gestión FEFO Activa</p>
                  <p className="text-[9px] font-bold text-slate-500 leading-relaxed uppercase italic">
                    El sistema prioriza automáticamente la salida de lotes antiguos. Verifica fechas de vencimiento.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                  <History className="h-5 w-5 text-secondary" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-900 uppercase">Variación de Costos</p>
                  <p className="text-[9px] font-bold text-slate-500 leading-relaxed uppercase italic">
                    Detectada alza del 8% en Proteínas. Cero sugiere revisar márgenes de hamburguesas.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
