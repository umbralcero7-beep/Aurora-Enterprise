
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
  Utensils,
  Package,
  Image as ImageIcon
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { useCollection, useFirestore } from "@/firebase"
import { collection, query, orderBy, addDoc, serverTimestamp, setDoc, doc } from "firebase/firestore"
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

export default function InventoryPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isNewMenuOpen, setIsNewMenuOpen] = useState(false)
  const [importing, setImporting] = useState(false)
  const [previewData, setPreviewData] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form states for new menu item
  const [menuItem, setMenuItem] = useState({
    name: "",
    price: "",
    category: "Platos Fuertes",
    imageUrl: ""
  })

  // Queries
  const suppliesRef = useMemo(() => {
    if (!db) return null
    return query(collection(db, "products"), orderBy("name"))
  }, [db])

  const menuRef = useMemo(() => {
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
        description: `Cero ha procesado ${previewData.length} insumos correctamente.`,
      })
      setIsImportOpen(false)
      setPreviewData([])
    } catch (error) {
      console.error(error)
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
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" /> {t.common.import}
          </Button>
          <Button className="bg-secondary hover:bg-secondary/90 shadow-lg" onClick={() => setIsNewMenuOpen(true)}>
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
                        No hay insumos registrados. Sube un Excel para comenzar.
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
                        La carta está vacía. Agrega platos para que aparezcan en el POS.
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
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-secondary" />
              Análisis de Insumos (Cero)
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto border rounded-lg bg-muted/20 my-4">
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
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setIsImportOpen(false); setPreviewData([]); }}>Descartar</Button>
            <Button className="bg-secondary hover:bg-secondary/90 font-bold" onClick={applyImport} disabled={importing}>
              {importing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
              Confirmar e Importar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
