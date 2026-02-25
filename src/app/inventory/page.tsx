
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
  Receipt,
  Wrench,
  DollarSign,
  Calendar,
  CheckCircle2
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
  DialogFooter
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { collection, query, orderBy, addDoc, serverTimestamp } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import { useRouter } from "next/navigation"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"

export default function InventoryPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  const router = useRouter()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [isExpenseOpen, setIsExpenseOpen] = useState(false)
  const [isAddingExpense, setIsAddingExpense] = useState(false)

  // Expense Form State
  const [expenseData, setExpenseData] = useState({
    description: "",
    amount: "",
    category: "Insumos"
  })

  const suppliesRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "supplies"), orderBy("name"))
  }, [db])

  const menuRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "menu"), orderBy("name"))
  }, [db])

  const expensesRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "expenses"), orderBy("date", "desc"))
  }, [db])

  const { data: supplies, loading: suppliesLoading } = useCollection(suppliesRef)
  const { data: menuItems, loading: menuLoading } = useCollection(menuRef)
  const { data: expenses, loading: expensesLoading } = useCollection(expensesRef)

  const handleAddExpense = async () => {
    if (!db || !user || !expenseData.description || !expenseData.amount) return
    setIsAddingExpense(true)
    try {
      await addDoc(collection(db, "expenses"), {
        ...expenseData,
        amount: Number(expenseData.amount),
        date: new Date().toISOString(),
        registeredBy: user.email,
        venueId: "central", // Default for now
        createdAt: serverTimestamp()
      })
      toast({ title: "Gasto Registrado", description: "Se ha guardado la factura correctamente." })
      setIsExpenseOpen(false)
      setExpenseData({ description: "", amount: "", category: "Insumos" })
    } catch (error) {
      console.error(error)
    } finally {
      setIsAddingExpense(false)
    }
  }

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
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">{t.inventory.title}</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">{t.inventory.subtitle}</p>
        </div>
        <div className="flex gap-3">
          <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="rounded-[1.2rem] h-12 px-6 border-slate-200 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all">
                <Receipt className="mr-2 h-4 w-4" /> {t.inventory.expenses.add}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-10">
              <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase tracking-tighter">Nuevo Gasto / Compra</DialogTitle>
                <CardDescription className="text-xs font-bold italic">Registra facturas de reparaciones, herramientas o compras rápidas.</CardDescription>
              </DialogHeader>
              <div className="space-y-6 py-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Descripción</Label>
                  <Input 
                    placeholder="Ej: Cambio de bombillos comedor" 
                    className="h-12 rounded-xl bg-slate-50 border-none px-5"
                    value={expenseData.description}
                    onChange={(e) => setExpenseData({...expenseData, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Monto</Label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      className="h-12 rounded-xl bg-slate-50 border-none px-5"
                      value={expenseData.amount}
                      onChange={(e) => setExpenseData({...expenseData, amount: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Categoría</Label>
                    <Select value={expenseData.category} onValueChange={(v) => setExpenseData({...expenseData, category: v})}>
                      <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl shadow-2xl">
                        <SelectItem value="Insumos">Materia Prima</SelectItem>
                        <SelectItem value="Mantenimiento">Reparaciones</SelectItem>
                        <SelectItem value="Herramientas">Equipos/Herramientas</SelectItem>
                        <SelectItem value="Otros">Otros Gastos</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button className="w-full bg-primary hover:bg-primary/90 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20" onClick={handleAddExpense} disabled={isAddingExpense}>
                  {isAddingExpense ? <Loader2 className="animate-spin h-4 w-4" /> : "Guardar en Balance"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button className="rounded-[1.2rem] h-12 px-8 bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 font-black text-[10px] uppercase tracking-widest transition-all" onClick={() => router.push('/settings')}>
            <Plus className="mr-2 h-5 w-5" /> {t.common.new}
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-10">
        <div className="flex-1 space-y-10">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder={t.common.search}
              className="pl-14 h-16 rounded-[1.8rem] bg-slate-50 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Tabs defaultValue="menu" className="space-y-10">
            <TabsList className="bg-slate-100 p-1.5 rounded-[1.8rem] h-16 w-full max-w-2xl grid grid-cols-3 border border-slate-100 shadow-sm">
              <TabsTrigger value="menu" className="rounded-[1.2rem] font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">
                <Utensils className="mr-2 h-4 w-4" /> {t.inventory.tabs.menu}
              </TabsTrigger>
              <TabsTrigger value="supplies" className="rounded-[1.2rem] font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">
                <Package className="mr-2 h-4 w-4" /> {t.inventory.tabs.supplies}
              </TabsTrigger>
              <TabsTrigger value="expenses" className="rounded-[1.2rem] font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">
                <Receipt className="mr-2 h-4 w-4" /> {t.inventory.tabs.expenses}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="menu">
              <div className="rounded-[2.5rem] border border-slate-100 bg-white overflow-hidden shadow-2xl shadow-slate-200/40">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow className="border-b border-slate-100">
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">Visual</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Nombre</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Categoría</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Precio</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Dispo.</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Acción</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {menuLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredMenu.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-32 text-slate-400 font-bold italic">No hay platos registrados.</TableCell></TableRow>
                    ) : filteredMenu.map((item) => (
                      <TableRow key={item.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                        <TableCell className="px-10 py-6">
                          {item.imageUrl ? <img src={item.imageUrl} className="h-14 w-14 rounded-[1.2rem] object-cover" /> : <div className="h-14 w-14 bg-slate-50 rounded-[1.2rem] flex items-center justify-center"><ImageIcon className="h-6 w-6 text-slate-200" /></div>}
                        </TableCell>
                        <TableCell className="font-black text-slate-900 uppercase text-xs">{item.name}</TableCell>
                        <TableCell><Badge variant="outline" className="rounded-full border-slate-200 text-slate-500 font-black uppercase text-[9px] px-3 py-1">{item.category}</Badge></TableCell>
                        <TableCell className="text-right font-black text-primary text-lg tracking-tighter">{formatCurrencyDetailed(Number(item.price))}</TableCell>
                        <TableCell className="text-center">
                          <div className={cn("h-2 w-2 rounded-full mx-auto", item.available ? "bg-emerald-500" : "bg-slate-200")} />
                        </TableCell>
                        <TableCell className="text-right px-10"><Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="h-5 w-5" /></Button></TableCell>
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
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">SKU</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Nombre</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Existencias</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Costo</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Unidad</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Acción</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {suppliesLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredSupplies.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-32 text-slate-400 font-bold italic">No hay materia prima registrada.</TableCell></TableRow>
                    ) : filteredSupplies.map((p) => (
                      <TableRow key={p.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                        <TableCell className="font-mono text-[10px] font-black text-primary uppercase px-10 py-6">{p.sku}</TableCell>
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

            <TabsContent value="expenses">
              <div className="rounded-[2.5rem] border border-slate-100 bg-white overflow-hidden shadow-2xl shadow-slate-200/40">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow className="border-b border-slate-100">
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">Fecha</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Descripción</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Categoría</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Monto</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Responsable</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expensesLoading ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : !expenses || expenses.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-32 text-slate-400 font-bold italic">No hay gastos o facturas registradas.</TableCell></TableRow>
                    ) : expenses.map((exp) => (
                      <TableRow key={exp.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                        <TableCell className="px-10 py-6 text-[10px] font-black text-slate-400">
                          {exp.date ? format(new Date(exp.date), "dd/MM/yy") : "---"}
                        </TableCell>
                        <TableCell className="font-black text-xs uppercase text-slate-700">{exp.description}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("rounded-full font-black text-[8px] uppercase px-3 py-1", 
                            exp.category === "Mantenimiento" ? "border-orange-200 text-orange-600" : 
                            exp.category === "Herramientas" ? "border-blue-200 text-blue-600" : "border-slate-200 text-slate-500"
                          )}>
                            {exp.category === "Mantenimiento" && <Wrench className="h-3 w-3 mr-1 inline" />}
                            {exp.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-black text-destructive text-lg tracking-tighter">-{formatCurrencyDetailed(exp.amount)}</TableCell>
                        <TableCell className="text-right px-10 text-[9px] font-bold text-slate-400 uppercase">{exp.registeredBy?.split('@')[0]}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="w-[400px] space-y-10">
          <Card className="rounded-[2.5rem] bg-slate-900 text-white p-10 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-4">
                <BrainCircuit className="h-8 w-8 text-primary" />
                <h3 className="font-black uppercase text-[11px] tracking-[0.2em] text-white">Análisis de Gastos</h3>
              </div>
              <div className="space-y-4">
                <p className="text-sm font-bold italic leading-relaxed text-slate-300">
                  "El registro de gastos ahora permite un balance neto real. He detectado que el mantenimiento representa el 4% de tus ingresos este mes."
                </p>
                <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase text-slate-500">Balance Activo</span>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="text-[10px] font-black uppercase text-emerald-500">Auditado</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-10 bg-slate-50/50">
            <div className="flex items-center justify-between mb-8">
               <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-400">Resumen del Mes</h4>
               <DollarSign className="h-5 w-5 text-slate-300" />
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-slate-400">Total Gastos</span>
                <span className="text-lg font-black text-destructive tracking-tighter">
                  {formatCurrencyDetailed(expenses?.reduce((acc, e) => acc + Number(e.amount), 0) || 0)}
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-1/3" />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
