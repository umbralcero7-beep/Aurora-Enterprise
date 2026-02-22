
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
  AlertTriangle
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
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, addDoc, serverTimestamp } from "firebase/firestore"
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
  const [importTarget, setImportTarget] = useState<'supplies' | 'menu'>('supplies')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form states for new menu item
  const [menuItem, setMenuItem] = useState({
    name: "",
    price: "",
    category: "Platos Fuertes",
    imageUrl: ""
  })

  // Queries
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
        
        // Sanitizar datos para asegurar que sean objetos planos serializables por Next.js Server Actions
        const sanitizedData = JSON.parse(JSON.stringify(data))
        
        setPreviewData(sanitizedData)
        setIsImportOpen(true)
        
        // AI Analysis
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
        toast({
          variant: "destructive",
          title: "Error de Archivo",
          description: "No se pudo leer el archivo Excel. Asegúrate de que no esté protegido."
        })
      }
    }
    reader.readAsBinaryString(file)
  }

  const applyImport = async () => {
    if (!db || previewData.length === 0) return
    setImporting(true)
    
    const collectionName = importTarget === 'supplies' ? 'supplies' : 'menu'
    
    try {
      for (const item of previewData) {
        // Construir el objeto de datos evitando valores undefined
        const dataToSave: any = {
          name: item.name || item.Name || item.Nombre || "Sin nombre",
          price: Number(item.price || item.Price || item.Precio || 0),
          createdAt: serverTimestamp(),
        }

        // Campos específicos por colección
        if (importTarget === 'supplies') {
          dataToSave.sku = item.sku || item.SKU || "S/N";
          dataToSave.stock = Number(item.stock || item.Stock || 0);
          dataToSave.unit = item.unit || item.Unit || item.Unidad || "Unidad";
        } else {
          dataToSave.category = item.category || item.Category || item.Categoría || "Platos Fuertes";
          dataToSave.available = true;
          dataToSave.imageUrl = item.imageUrl || item.Image || "";
        }

        await addDoc(collection(db, collectionName), dataToSave)
      }
      
      toast({
        title: "Importación Exitosa",
        description: `Cero ha procesado ${previewData.length} ${importTarget === 'supplies' ? 'insumos' : 'platos'} correctamente.`,
      })
      setIsImportOpen(false)
      setPreviewData([])
      setAnalysisResult(null)
    } catch (error) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Error de Importación",
        description: "No se pudieron guardar los datos en Firestore."
      })
    } finally {
      setImporting(false)
    }
  }

  const handleSaveMenuItem = async () => {
    if (!db || !menuItem.name || !menuItem.price) return
    try {
      await addDoc(collection(db, "menu"), {
        ...menuItem,
        price: Number(menuItem.price),
        available: true,
        createdAt: serverTimestamp()
      })
      toast({
        title: "Plato Agregado",
        description: `${menuItem.name} ya está disponible en el POS.`,
      })
      setIsNewMenuOpen(false)
      setMenuItem({ name: "", price: "", category: "Platos Fuertes", imageUrl: "" })
    } catch (error) {
      console.error(error)
    }
  }

  const getStatusBadge = (stock: number) => {
    if (stock <= 0) return <Badge variant="destructive">Sin Stock</Badge>
    if (stock < 20) return <Badge className="bg-orange-100 text-orange-700 border-none">Bajo Stock</Badge>
    return <Badge className="bg-emerald-100 text-emerald-700 border-none">Disponible</Badge>
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Gestión de Activos</h1>
          <p className="text-muted-foreground">Administra tus insumos (ERP) y tu carta de platos (Menú).</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef} 
            accept=".xlsx, .xls"
            onChange={handleFileUpload}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="font-bold border-primary text-primary">
            <Upload className="mr-2 h-4 w-4" /> {t.common.import}
          </Button>
          <Button className="bg-secondary hover:bg-secondary/90 shadow-lg font-bold" onClick={() => setIsNewMenuOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Nuevo Plato / Insumo
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar en inventario o carta..." 
            className="pl-10 bg-white shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="bg-white"><Filter className="mr-2 h-4 w-4" /> Filtros IA</Button>
      </div>

      <Tabs defaultValue="supplies" className="space-y-6">
        <TabsList className="bg-muted p-1 rounded-xl h-12 w-full max-w-md grid grid-cols-2">
          <TabsTrigger value="supplies" className="font-bold gap-2">
            <Package className="h-4 w-4" /> Insumos ERP
          </TabsTrigger>
          <TabsTrigger value="menu" className="font-bold gap-2">
            <Utensils className="h-4 w-4" /> Carta / Menú
          </TabsTrigger>
        </TabsList>

        <TabsContent value="supplies">
          <div className="rounded-2xl border bg-card overflow-hidden shadow-xl border-primary/10">
            {suppliesLoading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-primary font-bold">Cero está sincronizando los insumos...</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-[120px] font-bold">SKU</TableHead>
                    <TableHead className="font-bold">Insumo</TableHead>
                    <TableHead className="text-right font-bold">Stock</TableHead>
                    <TableHead className="text-right font-bold">Costo Unit.</TableHead>
                    <TableHead className="font-bold">Estado</TableHead>
                    <TableHead className="text-right font-bold">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSupplies.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-20 text-muted-foreground italic">
                        No hay insumos registrados. Sube un archivo de proveedores para comenzar.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSupplies.map((product) => (
                      <TableRow key={product.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell className="font-mono text-[10px] text-primary font-bold uppercase">{product.sku}</TableCell>
                        <TableCell className="font-semibold">{product.name}</TableCell>
                        <TableCell className="text-right font-medium">{product.stock}</TableCell>
                        <TableCell className="text-right font-mono font-bold">${Number(product.price).toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(product.stock)}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        <TabsContent value="menu">
          <div className="rounded-2xl border bg-card overflow-hidden shadow-xl border-primary/10">
            {menuLoading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-primary font-bold">Cero está preparando la carta...</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-bold">Imagen</TableHead>
                    <TableHead className="font-bold">Plato / Bebida</TableHead>
                    <TableHead className="font-bold">Categoría</TableHead>
                    <TableHead className="text-right font-bold">Precio Venta</TableHead>
                    <TableHead className="font-bold text-center">Estado</TableHead>
                    <TableHead className="text-right font-bold">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMenu.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-20 text-muted-foreground italic">
                        La carta está vacía. Sube tu menú para empezar a vender.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredMenu.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell>
                          {item.imageUrl ? (
                            <img src={item.imageUrl} className="h-10 w-10 rounded-lg object-cover border" />
                          ) : (
                            <div className="h-10 w-10 bg-muted rounded-lg flex items-center justify-center"><ImageIcon className="h-4 w-4 opacity-30" /></div>
                          )}
                        </TableCell>
                        <TableCell className="font-bold">{item.name}</TableCell>
                        <TableCell><Badge variant="outline">{item.category}</Badge></TableCell>
                        <TableCell className="text-right font-mono font-black text-primary">${Number(item.price).toFixed(2)}</TableCell>
                        <TableCell className="text-center">
                          {item.available ? <Badge className="bg-emerald-100 text-emerald-700 border-none">En Menú</Badge> : <Badge variant="outline">Agotado</Badge>}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* New Menu Item Dialog */}
      <Dialog open={isNewMenuOpen} onOpenChange={setIsNewMenuOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Nuevo Item de Carta</DialogTitle>
            <DialogDescription>Agrega un plato o bebida al menú del restaurante.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nombre del Plato</Label>
              <Input value={menuItem.name} onChange={(e) => setMenuItem({...menuItem, name: e.target.value})} placeholder="Ej: Hamburguesa de la Casa" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Precio de Venta</Label>
                <Input type="number" value={menuItem.price} onChange={(e) => setMenuItem({...menuItem, price: e.target.value})} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Categoría</Label>
                <Select value={menuItem.category} onValueChange={(val) => setMenuItem({...menuItem, category: val})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Entradas">Entradas</SelectItem>
                    <SelectItem value="Platos Fuertes">Platos Fuertes</SelectItem>
                    <SelectItem value="Bebidas">Bebidas</SelectItem>
                    <SelectItem value="Postres">Postres</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>URL de Imagen (Opcional)</Label>
              <Input value={menuItem.imageUrl} onChange={(e) => setMenuItem({...menuItem, imageUrl: e.target.value})} placeholder="https://..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewMenuOpen(false)}>Cancelar</Button>
            <Button onClick={handleSaveMenuItem} className="bg-primary font-bold">Guardar en Menú</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Preview Dialog */}
      <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-6 bg-slate-50 border-b">
            <div className="flex justify-between items-start">
              <div>
                <DialogTitle className="flex items-center gap-2 text-xl font-black text-primary">
                  <FileSpreadsheet className="h-6 w-6" />
                  Importador Inteligente
                </DialogTitle>
                <DialogDescription className="font-bold">
                  Pre-visualización de datos y análisis de integridad por IA Cero.
                </DialogDescription>
              </div>
              <div className="bg-white p-3 rounded-xl border border-primary/10 shadow-sm space-y-2 min-w-[200px]">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Destino de Importación</Label>
                <Select value={importTarget} onValueChange={(v: any) => setImportTarget(v)}>
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="supplies">Insumos ERP (Cocina)</SelectItem>
                    <SelectItem value="menu">Platos de Menú (Carta)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
            <div className="flex-1 overflow-auto p-6 border-r">
              <div className="rounded-lg border bg-white overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      {previewData.length > 0 && Object.keys(previewData[0]).map(key => (
                        <TableHead key={key} className="text-[10px] uppercase font-bold whitespace-nowrap">{key}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewData.map((row, i) => (
                      <TableRow key={i}>
                        {Object.values(row).map((val: any, j) => (
                          <TableCell key={j} className="text-xs whitespace-nowrap">{String(val)}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="w-full md:w-80 bg-slate-50 p-6 space-y-6">
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
                  <BrainCircuit className="h-4 w-4 text-secondary" />
                  Análisis de Cero
                </h4>
                
                {analyzing ? (
                  <div className="flex flex-col items-center py-10 gap-3 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-secondary" />
                    <p className="text-[10px] font-bold text-muted-foreground uppercase animate-pulse">Analizando formatos y calidad de datos...</p>
                  </div>
                ) : analysisResult ? (
                  <div className="space-y-4">
                    <Badge className={cn(
                      "w-full justify-center h-8 font-black uppercase text-[10px] tracking-widest",
                      analysisResult.status === 'clean' ? "bg-emerald-500" : "bg-orange-500"
                    )}>
                      {analysisResult.status === 'clean' ? "Datos Listos" : "Requiere Revisión"}
                    </Badge>
                    <div className="p-4 bg-white rounded-xl border border-primary/5 text-xs leading-relaxed font-medium italic shadow-inner">
                      "{analysisResult.summary}"
                    </div>
                    {analysisResult.suggestions?.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase opacity-60">Sugerencias:</p>
                        <ul className="space-y-2">
                          {analysisResult.suggestions.map((s: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2 text-[10px] font-bold text-muted-foreground">
                              <AlertTriangle className="h-3 w-3 text-orange-500 shrink-0" /> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">Inicia la importación para ver el análisis.</p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 bg-white border-t gap-3">
            <Button variant="ghost" onClick={() => { setIsImportOpen(false); setPreviewData([]); setAnalysisResult(null); }} className="font-bold">Descartar</Button>
            <Button className="bg-secondary hover:bg-secondary/90 font-black uppercase tracking-widest text-xs h-12 px-8 shadow-xl" onClick={applyImport} disabled={importing}>
              {importing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
              Confirmar e Importar {importTarget === 'supplies' ? 'Insumos' : 'Menú'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
