
"use client"

import { useState } from "react"
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Upload,
  BrainCircuit,
  Loader2,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import { useRouter } from "next/navigation"
import { cn, formatCurrencyDetailed } from "@/lib/utils"

export default function InventoryPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")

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

  return (
    <div className="p-8 space-y-10 bg-white min-h-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tighter text-slate-900 uppercase font-michroma">Gestión de Activos</h1>
          <p className="text-xs text-muted-foreground font-bold italic uppercase tracking-widest">ERP + Ingeniería de Menú</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push('/settings')} className="rounded-[1.2rem] h-12 px-6 border-slate-200 font-bold text-xs uppercase tracking-widest hover:bg-slate-50">
            <Upload className="mr-2 h-4 w-4" /> Importar Carta
          </Button>
          <Button className="rounded-[1.2rem] h-12 px-6 bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 font-bold text-xs uppercase tracking-widest">
            <Plus className="mr-2 h-4 w-4" /> Nuevo Registro
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar por nombre, SKU o categoría..." 
              className="pl-12 h-14 rounded-[1.5rem] bg-slate-50 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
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
                          No hay platos cargados. Sube tu carta desde el módulo de Configuración.
                        </TableCell>
                      </TableRow>
                    ) : filteredMenu.map((item) => (
                      <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                        <TableCell>
                          {item.imageUrl ? <img src={item.imageUrl} className="h-12 w-12 rounded-2xl object-cover border border-slate-100" /> : <div className="h-12 w-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100"><ImageIcon className="h-5 w-5 text-slate-200" /></div>}
                        </TableCell>
                        <TableCell className="font-bold text-slate-900">{item.name}</TableCell>
                        <TableCell><Badge variant="outline" className="rounded-full border-slate-200 text-slate-500 font-bold uppercase text-[9px]">{item.category}</Badge></TableCell>
                        <TableCell className="text-right font-black text-primary text-base">{formatCurrencyDetailed(Number(item.price))}</TableCell>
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
                      <TableRow><TableCell colSpan={6} className="text-center py-24 text-slate-400 font-bold italic">No hay insumos registrados en el ERP.</TableCell></TableRow>
                    ) : filteredSupplies.map((p) => (
                      <TableRow key={p.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                        <TableCell className="font-mono text-[10px] font-black text-primary uppercase">{p.sku}</TableCell>
                        <TableCell className="font-bold">{p.name}</TableCell>
                        <TableCell className="text-right font-black">{p.stock}</TableCell>
                        <TableCell className="text-right font-black text-secondary">{formatCurrencyDetailed(Number(p.price))}</TableCell>
                        <TableCell className="font-bold text-[10px] uppercase text-slate-400">{p.unit}</TableCell>
                        <TableCell className="text-right"><Button variant="ghost" size="icon" className="rounded-full"><MoreVertical className="h-4 w-4" /></Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="w-80 space-y-8">
          <Card className="rounded-[2rem] bg-primary text-white p-8 shadow-2xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <BrainCircuit className="h-7 w-7 text-white" />
                <h3 className="font-black uppercase text-[10px] tracking-widest">Cero Estratégico</h3>
              </div>
              <p className="text-sm font-bold italic leading-relaxed">
                "He sincronizado el inventario. Estoy listo para recalcular tus márgenes tan pronto realices la carga masiva del menú."
              </p>
              <div className="pt-4 border-t border-white/20">
                <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Status Híbrido</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-black uppercase">Escaneo Activo</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2rem] border-slate-100 shadow-xl p-8 bg-slate-50/50">
            <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-400 mb-6">Alertas ERP</h4>
            <div className="flex flex-col items-center justify-center py-10 opacity-30 text-center space-y-4">
              <Package className="h-10 w-10 text-slate-400" />
              <p className="text-[9px] font-black uppercase tracking-widest">Sin alertas críticas</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
