"use client"

import { useState, useRef } from "react"
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  Upload,
  BrainCircuit,
  Loader2,
  FileSpreadsheet,
  CheckCircle2,
  Utensils,
  Package,
  Image as ImageIcon,
  AlertTriangle,
  X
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
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import * as XLSX from 'xlsx'
import { useToast } from "@/hooks/use-toast"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { analyzeExcelData } from "@/ai/flows/excel-analysis-flow"
import { cn } from "@/lib/utils"

export default function InventoryPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isNewMenuOpen, setIsNewMenuOpen] = useState(false)
  const [importing, setImporting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [previewData, setPreviewData] = useState<any[]>([])
  const [importTarget, setImportTarget] = useState<'supplies' | 'menu'>('menu')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [menuItem, setMenuItem] = useState({
    name: "",
    price: "",
    category: "Platos Fuertes",
    imageUrl: ""
  })

  const suppliesRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "supplies"), orderBy("name"))
  }, [db])

  const menuRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "menu"), orderBy("name"))
  }, [db])

  const { data: supplies, loading: suppliesLoading } = useCollection(suppliesRef)
  const { data: menuItems, loading: menuLoading } = useCollection(menuRef)

  const filteredSupplies = supplies?.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const filteredMenu = menuItems?.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result
        const wb = XLSX.read(bstr, { type: 'binary' })
        const wsname = wb.SheetNames[0]
        const ws = wb.Sheets[wsname]
        const data = XLSX.utils.sheet_to_json(ws)
        
        const sanitizedData = JSON.parse(JSON.stringify(data))
        setPreviewData(sanitizedData)
        setIsImportOpen(true)
        
        setAnalyzing(true)
        try {
          const result = await analyzeExcelData({
            filename: file.name,
            rawData: sanitizedData
          })
          setAnalysisResult(result)
        } catch (err) {
          console.error("Error en análisis IA:", err)
        } finally {
          setAnalyzing(false)
        }
      } catch (excelErr) {
        console.error("Error leyendo Excel:", excelErr)
        toast({ variant: "destructive", title: "Error de Archivo", description: "No se pudo leer el archivo Excel." })
      }
    }
    reader.readAsBinaryString(file)
  }

  const applyImport = () => {
    if (!db || previewData.length === 0) return
    setImporting(true)
    
    const collectionName = importTarget === 'supplies' ? 'supplies' : 'menu'
    const colRef = collection(db, collectionName)
    
    previewData.forEach((item) => {
      const dataToSave: any = {
        name: item.name || item.Name || item.Nombre || item.Plato || "Sin nombre",
        price: Number(item.price || item.Price || item.Precio || 0),
        createdAt: new Date().toISOString(),
      }

      if (importTarget === 'supplies') {
        dataToSave.sku = item.sku || item.SKU || "S/N";
        dataToSave.stock = Number(item.stock || item.Stock || 0);
        dataToSave.unit = item.unit || item.Unit || item.Unidad || "Unidad";
      } else {
        dataToSave.category = item.category || item.Category || item.Categoría || "General";
        dataToSave.available = true;
        dataToSave.imageUrl = item.imageUrl || item.Image || "";
      }

      addDocumentNonBlocking(colRef, dataToSave);
    });
    
    toast({ title: "Importación Exitosa", description: `Aurora ha procesado ${previewData.length} registros.` })
    setIsImportOpen(false)
    setPreviewData([])
    setAnalysisResult(null)
    setImporting(false)
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const handleSaveMenuItem = () => {
    if (!db || !menuItem.name || !menuItem.price) return
    const colRef = collection(db, "menu")
    const data = { ...menuItem, price: Number(menuItem.price), available: true, createdAt: new Date().toISOString() }
    addDocumentNonBlocking(colRef, data)
    toast({ title: "Guardado", description: `${menuItem.name} agregado correctamente.` })
    setIsNewMenuOpen(false)
    setMenuItem({ name: "", price: "", category: "Platos Fuertes", imageUrl: "" })
  }

  return (
    <div className="p-8 space-y-10 bg-white min-h-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tighter text-slate-900 uppercase">Gestión de Activos</h1>
          <p className="text-xs text-muted-foreground font-bold italic">ERP + Ingeniería de Menú</p>
        </div>
        <div className="flex gap-3">
          <input type="file" className="hidden" ref={fileInputRef} accept=".xlsx, .xls" onChange={handleFileUpload} />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="rounded-[1.2rem] h-12 px-6 border-slate-200 font-bold text-xs uppercase tracking-widest hover:bg-slate-50">
            <Upload className="mr-2 h-4 w-4" /> Importar Excel
          </Button>
          <Button className="rounded-[1.2rem] h-12 px-6 bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 font-bold text-xs uppercase tracking-widest" onClick={() => setIsNewMenuOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Nuevo Registro
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Buscar por nombre, SKU o categoría..." 
            className="pl-12 h-14 rounded-[1.5rem] bg-slate-50 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="menu" className="space-y-8">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-14 w-full max-w-md grid grid-cols-2">
          <TabsTrigger value="menu" className="rounded-[1rem] font-bold text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Utensils className="mr-2 h-4 w-4" /> Menú / Carta
          </TabsTrigger>
          <TabsTrigger value="supplies" className="rounded-[1rem] font-bold text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Package className="mr-2 h-4 w-4" /> Insumos ERP
          </TabsTrigger>
        </TabsList>

        <TabsContent value="menu">
          <div className="rounded-[2rem] border border-slate-100 bg-white overflow-hidden shadow-xl shadow-slate-200/40">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="border-b border-slate-100">
                  <TableHead className="font-black text-[10px] uppercase tracking-widest py-6">Imagen</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest">Plato / Bebida</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest">Categoría</TableHead>
                  <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Precio Venta</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Estado</TableHead>
                  <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {menuLoading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                ) : filteredMenu.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-24 text-slate-400 font-bold italic">
                      No hay platos en la carta. Sube tu menú en Excel para comenzar las pruebas.
                    </TableCell>
                  </TableRow>
                ) : filteredMenu.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                    <TableCell>
                      {item.imageUrl ? <img src={item.imageUrl} className="h-12 w-12 rounded-2xl object-cover border border-slate-100" /> : <div className="h-12 w-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100"><ImageIcon className="h-5 w-5 text-slate-200" /></div>}
                    </TableCell>
                    <TableCell className="font-bold text-slate-900">{item.name}</TableCell>
                    <TableCell><Badge variant="outline" className="rounded-full border-slate-200 text-slate-500 font-bold uppercase text-[9px]">{item.category}</Badge></TableCell>
                    <TableCell className="text-right font-black text-primary text-base">${Number(item.price).toFixed(2)}</TableCell>
                    <TableCell className="text-center">
                      <Badge className={cn("rounded-full font-black text-[9px] uppercase px-3 py-1", item.available ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500")}>{item.available ? "Disponible" : "Agotado"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100"><MoreVertical className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="supplies">
          <div className="rounded-[2rem] border border-slate-100 bg-white overflow-hidden shadow-xl shadow-slate-200/40">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="border-b border-slate-100">
                  <TableHead className="font-black text-[10px] uppercase tracking-widest py-6">SKU</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest">Insumo</TableHead>
                  <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Stock</TableHead>
                  <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Costo</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest">Unidad</TableHead>
                  <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliesLoading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                ) : filteredSupplies.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-24 text-slate-400 font-bold italic">Módulo de insumos ERP vacío.</TableCell></TableRow>
                ) : filteredSupplies.map((p) => (
                  <TableRow key={p.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                    <TableCell className="font-mono text-[10px] font-black text-primary uppercase">{p.sku}</TableCell>
                    <TableCell className="font-bold">{p.name}</TableCell>
                    <TableCell className="text-right font-black">{p.stock}</TableCell>
                    <TableCell className="text-right font-black text-secondary">${Number(p.price).toFixed(2)}</TableCell>
                    <TableCell className="font-bold text-[10px] uppercase text-slate-400">{p.unit}</TableCell>
                    <TableCell className="text-right"><Button variant="ghost" size="icon" className="rounded-full"><MoreVertical className="h-4 w-4" /></Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Import Dialog */}
      <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
        <DialogContent className="max-w-5xl rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-8 bg-slate-50 border-b flex flex-row justify-between items-center">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                <FileSpreadsheet className="h-6 w-6" /> Importador Inteligente
              </DialogTitle>
              <DialogDescription className="font-bold text-xs text-slate-400">Verificación de datos por IA Cero.</DialogDescription>
            </div>
            <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3 min-w-[240px]">
              <span className="text-[9px] font-black uppercase text-slate-400 pl-2">Destino:</span>
              <Select value={importTarget} onValueChange={(v: any) => setImportTarget(v)}>
                <SelectTrigger className="h-10 border-none bg-slate-50 rounded-xl font-bold text-xs uppercase"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-xl"><SelectItem value="menu">Menú / Carta</SelectItem><SelectItem value="supplies">Insumos ERP</SelectItem></SelectContent>
              </Select>
            </div>
          </DialogHeader>
          <div className="flex h-[500px]">
            <div className="flex-1 overflow-auto p-8 border-r border-slate-50">
              <div className="rounded-2xl border border-slate-100 overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      {previewData.length > 0 && Object.keys(previewData[0]).map(k => <TableHead key={k} className="text-[10px] font-black uppercase">{k}</TableHead>)}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewData.slice(0, 10).map((row, i) => (
                      <TableRow key={i}>
                        {Object.values(row).map((v: any, j) => <TableCell key={j} className="text-xs font-medium">{String(v)}</TableCell>)}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {previewData.length > 10 && <div className="p-4 text-center text-[10px] font-bold text-slate-300 uppercase italic">Mostrando primeras 10 de {previewData.length} filas...</div>}
              </div>
            </div>
            <div className="w-80 bg-slate-50/50 p-8 space-y-6">
              <h4 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary">
                <BrainCircuit className="h-4 w-4 text-secondary" /> Análisis Estratégico
              </h4>
              {analyzing ? (
                <div className="flex flex-col items-center py-20 gap-4 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-secondary" />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Cero verificando ROI...</p>
                </div>
              ) : analysisResult ? (
                <div className="space-y-4">
                  <Badge className={cn("w-full justify-center py-2 font-black text-[10px] uppercase rounded-xl tracking-widest", analysisResult.status === 'clean' ? "bg-emerald-500" : "bg-orange-500")}>
                    {analysisResult.status === 'clean' ? "Validación Exitosa" : "Requiere Ajustes"}
                  </Badge>
                  <div className="bg-white p-5 rounded-2xl border border-slate-100 text-xs italic font-bold leading-relaxed shadow-sm text-slate-600">"{analysisResult.summary}"</div>
                </div>
              ) : <p className="text-xs text-slate-400 italic">Sube un archivo para iniciar el escaneo.</p>}
            </div>
          </div>
          <DialogFooter className="p-8 bg-white border-t flex justify-between">
            <Button variant="ghost" onClick={() => { setIsImportOpen(false); setPreviewData([]); }} className="font-black text-xs uppercase rounded-xl h-12 px-6">Cancelar</Button>
            <Button className="bg-primary hover:bg-primary/90 rounded-xl h-12 px-10 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20" onClick={applyImport} disabled={importing}>
              {importing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
              Confirmar Carga Híbrida
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}