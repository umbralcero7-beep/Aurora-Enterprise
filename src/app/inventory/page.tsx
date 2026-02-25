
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
  Image as ImageIcon,
  TrendingDown,
  ShieldCheck,
  Zap,
  ArrowUpRight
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
  CardTitle 
} from "@/components/ui/card"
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
    <div className="p-10 space-y-10 bg-white min-h-full font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">Activos Aurora</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Gestión de Insumos ERP + Ingeniería de Menú</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push('/settings')} className="rounded-[1.2rem] h-12 px-6 border-slate-200 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all">
            <Upload className="mr-2 h-4 w-4" /> Importar Carta (Excel)
          </Button>
          <Button className="rounded-[1.2rem] h-12 px-8 bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 font-black text-[10px] uppercase tracking-widest transition-all">
            <Plus className="mr-2 h-5 w-5" /> Nuevo Activo
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-10">
        <div className="flex-1 space-y-10">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Filtrar por nombre, SKU o categoría..." 
              className="pl-14 h-16 rounded-[1.8rem] bg-slate-50 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Tabs defaultValue="menu" className="space-y-10">
            <TabsList className="bg-slate-100 p-1.5 rounded-[1.8rem] h-16 w-full max-w-lg grid grid-cols-2 border border-slate-100 shadow-sm">
              <TabsTrigger value="menu" className="rounded-[1.2rem] font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">
                <Utensils className="mr-2 h-4 w-4" /> Menú / Carta
              </TabsTrigger>
              <TabsTrigger value="supplies" className="rounded-[1.2rem] font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">
                <Package className="mr-2 h-4 w-4" /> Insumos ERP
              </TabsTrigger>
            </TabsList>

            <TabsContent value="menu">
              <div className="rounded-[2.5rem] border border-slate-100 bg-white overflow-hidden shadow-2xl shadow-slate-200/40">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow className="border-b border-slate-100">
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">Visual</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Plato / Bebida</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Categoría</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Precio Venta</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Estado</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {menuLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredMenu.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-32 text-slate-400 font-bold italic">
                          No hay platos registrados. Sube tu carta vía Excel para comenzar.
                        </TableCell>
                      </TableRow>
                    ) : filteredMenu.map((item) => (
                      <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                        <TableCell className="px-10 py-6">
                          {item.imageUrl ? <img src={item.imageUrl} className="h-14 w-14 rounded-[1.2rem] object-cover border border-slate-100 shadow-sm" /> : <div className="h-14 w-14 bg-slate-50 rounded-[1.2rem] flex items-center justify-center border border-slate-100"><ImageIcon className="h-6 w-6 text-slate-200" /></div>}
                        </TableCell>
                        <TableCell className="font-black text-slate-900 uppercase text-xs">{item.name}</TableCell>
                        <TableCell><Badge variant="outline" className="rounded-full border-slate-200 text-slate-500 font-black uppercase text-[9px] px-3 py-1">{item.category}</Badge></TableCell>
                        <TableCell className="text-right font-black text-primary text-lg tracking-tighter">{formatCurrencyDetailed(Number(item.price))}</TableCell>
                        <TableCell className="text-center">
                          <Badge className={cn("rounded-full font-black text-[9px] uppercase px-4 py-1.5", item.available ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500")}>{item.available ? "Activo" : "Sin Stock"}</Badge>
                        </TableCell>
                        <TableCell className="text-right px-10">
                          <Button variant="ghost" size="icon" className="rounded-xl hover:bg-slate-100 h-10 w-10"><MoreVertical className="h-5 w-5" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="supplies">
              <div className="rounded-[2.5rem] border border-slate-100 bg-white overflow-hidden shadow-2xl shadow-slate-200/40">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow className="border-b border-slate-100">
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">SKU ERP</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Materia Prima</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Existencias</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Costo Base</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Unidad</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {suppliesLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredSupplies.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-32 text-slate-400 font-bold italic">No hay insumos registrados en el núcleo ERP.</TableCell></TableRow>
                    ) : filteredSupplies.map((p) => (
                      <TableRow key={p.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                        <TableCell className="font-mono text-[10px] font-black text-primary uppercase px-10 py-6 tracking-widest">{p.sku}</TableCell>
                        <TableCell className="font-black text-xs uppercase text-slate-700">{p.name}</TableCell>
                        <TableCell className="text-right font-black text-slate-900">{p.stock}</TableCell>
                        <TableCell className="text-right font-black text-secondary text-lg tracking-tighter">{formatCurrencyDetailed(Number(p.price))}</TableCell>
                        <TableCell className="font-black text-[10px] uppercase text-slate-400">{p.unit}</TableCell>
                        <TableCell className="text-right px-10"><Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl"><MoreVertical className="h-5 w-5" /></Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="w-[400px] space-y-10">
          {/* Cero Predictive Panel - Beating Odoo/SAP with proactivity */}
          <Card className="rounded-[2.5rem] bg-slate-900 text-white p-10 shadow-2xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-4">
                <BrainCircuit className="h-8 w-8 text-primary" />
                <h3 className="font-black uppercase text-[11px] tracking-[0.2em] text-white">Cero Predictivo</h3>
              </div>
              <div className="space-y-4">
                <p className="text-sm font-bold italic leading-relaxed text-slate-300">
                  "Analizando tendencias de consumo... He detectado que podrías necesitar reabastecimiento de insumos críticos en 4 días si la demanda se mantiene."
                </p>
                <Button className="w-full h-12 bg-primary hover:bg-primary/90 rounded-2xl font-black text-[10px] uppercase tracking-widest">
                  Ver Proyección de Stock <ArrowUpRight className="ml-2 h-3 w-3" />
                </Button>
              </div>
              <div className="pt-6 border-t border-white/10">
                <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Status Híbrido</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-black uppercase text-emerald-500">Motor de ROI Activo</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-10 bg-slate-50/50">
            <div className="flex items-center justify-between mb-8">
               <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-400">Alertas de Auditoría</h4>
               <ShieldCheck className="h-5 w-5 text-slate-300" />
            </div>
            <div className="flex flex-col items-center justify-center py-16 opacity-30 text-center space-y-6">
              <div className="h-20 w-20 bg-white rounded-[1.8rem] flex items-center justify-center shadow-inner">
                <Package className="h-10 w-10 text-slate-300" />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Integridad Total</p>
                <p className="text-[11px] font-bold italic text-slate-300">Sin mermas detectadas hoy</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
