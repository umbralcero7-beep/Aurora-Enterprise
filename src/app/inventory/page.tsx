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
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, orderBy, addDoc, serverTimestamp, where, doc } from "firebase/firestore"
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

  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = profile?.assignedVenue || (isSuperUser ? 'Matu' : 'Sede Central');

  const suppliesRef = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(
      collection(db, "supplies"), 
      where("businessId", "==", effectiveBusinessId),
      orderBy("name")
    )
  }, [db, effectiveBusinessId])

  const menuRef = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(
      collection(db, "menu"), 
      where("businessId", "==", effectiveBusinessId),
      orderBy("name")
    )
  }, [db, effectiveBusinessId])

  const expensesRef = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(
      collection(db, "expenses"), 
      where("businessId", "==", effectiveBusinessId),
      orderBy("date", "desc")
    )
  }, [db, effectiveBusinessId])

  const { data: supplies, isLoading: suppliesLoading } = useCollection(suppliesRef)
  const { data: menuItems, isLoading: menuLoading } = useCollection(menuRef)
  const { data: expenses, isLoading: expensesLoading } = useCollection(expensesRef)

  const handleAddExpense = async () => {
    if (!db || !user || !expenseData.description || !expenseData.amount || !effectiveBusinessId) return
    setIsAddingExpense(true)
    try {
      await addDoc(collection(db, "expenses"), {
        ...expenseData,
        amount: Number(expenseData.amount),
        date: new Date().toISOString(),
        registeredBy: user.email,
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        createdAt: serverTimestamp()
      })
      toast({ title: "Gasto Registrado", description: `Se ha guardado la factura en ${effectiveVenueName}.` })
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
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Gestión de Insumos • {effectiveVenueName}</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Control de activos y gastos operativos aislados.</p>
        </div>
        <div className="flex gap-3">
          <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="rounded-xl h-12 px-8 border-slate-200 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all">
                <Receipt className="mr-2 h-4 w-4" /> Registrar Gasto / Compra
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white">
              <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase tracking-tighter">Nueva Compra o Reparación</DialogTitle>
                <CardDescription className="text-xs font-bold italic text-slate-400">Registra facturas vinculadas a {effectiveVenueName}.</CardDescription>
              </DialogHeader>
              <div className="space-y-6 py-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">¿Qué se compró?</Label>
                  <Input 
                    placeholder="Ej: Bombillos comedor / Reparación Licuadora" 
                    className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold text-sm"
                    value={expenseData.description}
                    onChange={(e) => setExpenseData({...expenseData, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Monto Total</Label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      className="h-12 rounded-xl bg-slate-50 border-none px-5 font-black text-primary"
                      value={expenseData.amount}
                      onChange={(e) => setExpenseData({...expenseData, amount: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Categoría</Label>
                    <Select value={expenseData.category} onValueChange={(v) => setExpenseData({...expenseData, category: v})}>
                      <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none px-5 font-black text-[10px] uppercase tracking-widest">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                        <SelectItem value="Insumos" className="text-[10px] font-black uppercase py-3">Materia Prima</SelectItem>
                        <SelectItem value="Mantenimiento" className="text-[10px] font-black uppercase py-3">Reparaciones</SelectItem>
                        <SelectItem value="Herramientas" className="text-[10px] font-black uppercase py-3">Equipos</SelectItem>
                        <SelectItem value="Otros" className="text-[10px] font-black uppercase py-3">Otros</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button className="w-full bg-primary hover:bg-primary/90 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20" onClick={handleAddExpense} disabled={isAddingExpense}>
                  {isAddingExpense ? <Loader2 className="animate-spin h-4 w-4" /> : "Guardar en Balance de Caja"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button className="rounded-xl h-12 px-10 bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 font-black text-[10px] uppercase tracking-widest transition-all" onClick={() => router.push('/settings')}>
            <Plus className="mr-2 h-5 w-5" /> Agregar Nuevo Activo
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-10">
        <div className="flex-1 space-y-10">
          <div className="relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder={`Buscar en el inventario de ${effectiveVenueName}...`}
              className="pl-16 h-16 rounded-[1.8rem] bg-slate-50 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-bold placeholder:text-slate-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Tabs defaultValue="menu" className="space-y-10">
            <TabsList className="bg-slate-100 p-1.5 rounded-[1.8rem] h-16 w-full max-w-2xl grid grid-cols-3 border border-slate-100">
              <TabsTrigger value="menu" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">
                <Utensils className="mr-3 h-4 w-4" /> Carta de Ventas
              </TabsTrigger>
              <TabsTrigger value="supplies" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">
                <Package className="mr-3 h-4 w-4" /> Materia Prima
              </TabsTrigger>
              <TabsTrigger value="expenses" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">
                <Receipt className="mr-3 h-4 w-4" /> Gastos y Compras
              </TabsTrigger>
            </TabsList>

            <TabsContent value="menu">
              <div className="rounded-[2.5rem] border border-slate-100 bg-white overflow-hidden shadow-2xl shadow-slate-200/40">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow className="border-b border-slate-100">
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">Visual</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Nombre del Plato</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Categoría</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Precio</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Estatus</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Acción</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {menuLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredMenu.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-32 text-slate-400 font-bold italic">No hay platos registrados en {effectiveVenueName}.</TableCell></TableRow>
                    ) : filteredMenu.map((item) => (
                      <TableRow key={item.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                        <TableCell className="px-10 py-6">
                          {item.imageUrl ? <img src={item.imageUrl} className="h-14 w-14 rounded-2xl object-cover shadow-sm" /> : <div className="h-14 w-14 bg-slate-50 rounded-2xl flex items-center justify-center border border-dashed border-slate-200"><ImageIcon className="h-6 w-6 text-slate-200" /></div>}
                        </TableCell>
                        <TableCell className="font-black text-slate-900 uppercase text-xs">{item.name}</TableCell>
                        <TableCell><Badge variant="outline" className="rounded-full border-slate-200 text-slate-500 font-black uppercase text-[9px] px-4 py-1">{item.category}</Badge></TableCell>
                        <TableCell className="text-right font-black text-primary text-xl tracking-tighter">{formatCurrencyDetailed(Number(item.price))}</TableCell>
                        <TableCell className="text-center">
                          <div className={cn("h-2.5 w-2.5 rounded-full mx-auto shadow-sm", item.available ? "bg-emerald-500" : "bg-slate-200")} />
                        </TableCell>
                        <TableCell className="text-right px-10"><Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 text-slate-300"><MoreVertical className="h-5 w-5" /></Button></TableCell>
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
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Nombre Insumo</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Stock Real</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Costo Unitario</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Unidad</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Acción</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {suppliesLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredSupplies.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-32 text-slate-400 font-bold italic">No hay materia prima registrada en {effectiveVenueName}.</TableCell></TableRow>
                    ) : filteredSupplies.map((p) => (
                      <TableRow key={p.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                        <TableCell className="font-mono text-[10px] font-black text-primary uppercase px-10 py-6 tracking-tighter">{p.sku}</TableCell>
                        <TableCell className="font-black text-xs uppercase text-slate-700">{p.name}</TableCell>
                        <TableCell className="text-right font-black text-slate-900">{p.stock}</TableCell>
                        <TableCell className="text-right font-black text-secondary text-lg tracking-tighter">{formatCurrencyDetailed(Number(p.price))}</TableCell>
                        <TableCell className="font-black text-[10px] uppercase text-slate-400">{p.unit}</TableCell>
                        <TableCell className="text-right px-10"><Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-slate-300"><MoreVertical className="h-5 w-5" /></Button></TableCell>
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
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Tipo de Gasto</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Monto</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Auditor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expensesLoading ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : !expenses || expenses.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-32 text-slate-400 font-bold italic">No hay gastos registrados para {effectiveVenueName}.</TableCell></TableRow>
                    ) : expenses.map((exp) => (
                      <TableRow key={exp.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                        <TableCell className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                          {exp.date ? format(new Date(exp.date), "dd/MM/yy") : "---"}
                        </TableCell>
                        <TableCell className="font-black text-xs uppercase text-slate-700">{exp.description}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("rounded-full font-black text-[8px] uppercase px-4 py-1", 
                            exp.category === "Mantenimiento" ? "border-orange-200 text-orange-600 bg-orange-50/50" : 
                            exp.category === "Herramientas" ? "border-blue-200 text-blue-600 bg-blue-50/50" : "border-slate-200 text-slate-500 bg-slate-50/50"
                          )}>
                            {exp.category === "Mantenimiento" && <Wrench className="h-3 w-3 mr-2 inline" />}
                            {exp.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-black text-destructive text-xl tracking-tighter">-{formatCurrencyDetailed(exp.amount)}</TableCell>
                        <TableCell className="text-right px-10 text-[9px] font-black text-slate-400 uppercase">{exp.registeredBy?.split('@')[0]}</TableCell>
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
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-10">
              <div className="flex items-center gap-4">
                <BrainCircuit className="h-8 w-8 text-primary" />
                <h3 className="font-black uppercase text-[11px] tracking-[0.3em] text-white">Análisis de Operación</h3>
              </div>
              <div className="space-y-6">
                <p className="text-sm font-bold italic leading-relaxed text-slate-300">
                  "He integrado los gastos de {effectiveVenueName} al balance de activos. El ROI operativo se mantiene bajo vigilancia técnica por sede."
                </p>
                <div className="pt-8 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Balance {effectiveVenueName}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">Auditado</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-10 bg-slate-50/20">
            <div className="flex items-center justify-between mb-10">
               <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-400">Gasto Mensual • {effectiveVenueName}</h4>
               <DollarSign className="h-5 w-5 text-slate-300" />
            </div>
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-slate-400">Total Facturado</span>
                <span className="text-2xl font-black text-destructive tracking-tighter">
                  {formatCurrencyDetailed(expenses?.reduce((acc, e) => acc + Number(e.amount), 0) || 0)}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                <div className="h-full bg-primary w-1/3 transition-all duration-1000" />
              </div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center italic">
                Optimización de capital activa en esta sede.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
