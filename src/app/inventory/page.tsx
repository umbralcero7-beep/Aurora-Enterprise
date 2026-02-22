
"use client"

import { useState, useMemo, useRef } from "react"
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  Download,
  Upload,
  BrainCircuit,
  Loader2,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useCollection, useFirestore } from "@/firebase"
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

export default function InventoryPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [importing, setImporting] = useState(false)
  const [previewData, setPreviewData] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const productsRef = useMemo(() => {
    if (!db) return null
    return query(collection(db, "products"), orderBy("name"))
  }, [db])

  const { data: products, loading } = useCollection(productsRef)

  const filteredProducts = products?.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (evt) => {
      const bstr = evt.target?.result
      const wb = XLSX.read(bstr, { type: 'binary' })
      const wsname = wb.SheetNames[0]
      const ws = wb.Sheets[wsname]
      const data = XLSX.utils.sheet_to_json(ws)
      setPreviewData(data)
      setIsImportOpen(true)
    }
    reader.readAsBinaryString(file)
  }

  const applyImport = async () => {
    if (!db || previewData.length === 0) return
    setImporting(true)
    
    try {
      for (const item of previewData) {
        await addDoc(collection(db, "products"), {
          ...item,
          createdAt: serverTimestamp(),
          status: 'active'
        })
      }
      toast({
        title: "Importación Exitosa",
        description: `Cero ha procesado ${previewData.length} productos correctamente.`,
      })
      setIsImportOpen(false)
      setPreviewData([])
    } catch (error) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Error de Importación",
        description: "Hubo un problema al guardar los datos en Firestore.",
      })
    } finally {
      setImporting(false)
    }
  }

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredProducts)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Inventario Aurora")
    XLSX.writeFile(wb, `Aurora_Inventario_${new Date().toISOString().split('T')[0]}.xlsx`)
    
    toast({
      title: "Reporte Generado",
      description: "El archivo Excel se ha descargado correctamente.",
    })
  }

  const getStatusBadge = (status: string, stock: number, minStock: number = 20) => {
    if (stock <= 0) return <Badge variant="destructive">Sin Stock</Badge>
    if (stock < minStock) return <Badge className="bg-orange-100 text-orange-700 border-none">Bajo Stock</Badge>
    return <Badge className="bg-emerald-100 text-emerald-700 border-none">Disponible</Badge>
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t.nav.products}</h1>
          <p className="text-muted-foreground">Gestión inteligente de activos asistida por IA Cero.</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef} 
            accept=".xlsx, .xls"
            onChange={handleFileUpload}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" /> {t.common.import}
          </Button>
          <Button variant="outline" onClick={exportToExcel}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> {t.common.export}
          </Button>
          <Button className="bg-secondary hover:bg-secondary/90 shadow-lg">
            <Plus className="mr-2 h-4 w-4" /> {t.common.newProduct}
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder={t.common.search} 
            className="pl-10 bg-white shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="bg-white"><Filter className="mr-2 h-4 w-4" /> Filtros IA</Button>
      </div>

      <div className="rounded-2xl border bg-card overflow-hidden shadow-xl border-primary/10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-primary font-bold animate-pulse">Cero está sincronizando el inventario...</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[120px] font-bold">SKU</TableHead>
                <TableHead className="font-bold">Producto</TableHead>
                <TableHead className="font-bold">Categoría</TableHead>
                <TableHead className="text-right font-bold">Stock</TableHead>
                <TableHead className="text-right font-bold">Precio Unitario</TableHead>
                <TableHead className="font-bold">Estado</TableHead>
                <TableHead className="text-right font-bold">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-20 text-muted-foreground italic">
                    No hay productos registrados. Importa un Excel para comenzar.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => (
                  <TableRow key={product.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-mono text-[10px] text-primary font-bold uppercase tracking-wider">{product.sku}</TableCell>
                    <TableCell className="font-semibold">{product.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-medium">{product.category}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={product.stock < 20 ? 'text-destructive font-black' : 'font-medium'}>
                        {product.stock}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold">${Number(product.price).toFixed(2)}</TableCell>
                    <TableCell>{getStatusBadge(product.status, product.stock)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Gestión</DropdownMenuLabel>
                          <DropdownMenuItem>Ver Análisis de Cero</DropdownMenuItem>
                          <DropdownMenuItem>Editar Stock</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive font-bold">Archivar</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Import Preview Dialog */}
      <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-secondary" />
              Vista Previa de Análisis (Cero)
            </DialogTitle>
            <DialogDescription>
              Cero ha procesado tu archivo Excel. Revisa los datos antes de aplicarlos.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto border rounded-lg bg-muted/20">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  {previewData.length > 0 && Object.keys(previewData[0]).map(key => (
                    <TableHead key={key} className="text-[10px] uppercase font-bold">{key}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {previewData.map((row, i) => (
                  <TableRow key={i}>
                    {Object.values(row).map((val: any, j) => (
                      <TableCell key={j} className="text-xs">{String(val)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button variant="outline" onClick={() => { setIsImportOpen(false); setPreviewData([]); }}>
              Descartar
            </Button>
            <Button className="bg-secondary hover:bg-secondary/90 font-bold" onClick={applyImport} disabled={importing}>
              {importing ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Procesando...</>
              ) : (
                <><CheckCircle2 className="mr-2 h-4 w-4" /> Confirmar e Importar</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
