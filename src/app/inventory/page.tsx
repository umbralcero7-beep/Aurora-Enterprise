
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

  const isSupport = profile?.role === 'SUPPORT' || isSuperUser;
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = isSupport ? 'GLOBAL' : (profile?.assignedVenue || 'Sede Central');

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

  const filteredSupplies = supplies?.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const filteredMenu = menuItems?.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  return (
    <div className="p-6 md:p-10 space-y-8 bg-white min-h-full font-body overflow-x-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Gestión Operativa • {effectiveVenueName}</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Control de Activos, Carta y Gastos Auditados.</p>
        </div>
        {!isSupport && (
          <div className="flex gap-3 w-full md:w-auto">
            <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex-1 md:flex-none rounded-xl h-14 md:h-12 px-8 border-slate-200 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
                  <Receipt className="mr-2 h-4 w-4 text-primary" /> Registrar Egreso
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
            <Button className="flex-1 md:flex-none rounded-xl h-14 md:h-12 px-10 bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 font-black text-[10px] uppercase tracking-widest transition-all active:scale-95" onClick={() => router.push('/settings')}>
              <Plus className="mr-2 h-5 w-5" /> Agregar Activo
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        <div className="flex-1 space-y-10">
          <div className="relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder={`Buscar en el inventario de ${effectiveVenueName}...`}
              className="pl-16 h-16 rounded-[1.8rem] bg-slate-50 border-none shadow-none text-sm font-bold placeholder:text-slate-300 focus:ring-2 focus:ring-primary/10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Tabs defaultValue="menu" className="space-y-10">
            <TabsList className="bg-slate-100 p-1.5 rounded-[1.8rem] h-16 w-full max-w-2xl grid grid-cols-3 border border-slate-100 overflow-hidden">
              <TabsTrigger value="menu" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md transition-all">
                <Utensils className="mr-3 h-4 w-4" /> La Carta
              </TabsTrigger>
              <TabsTrigger value="supplies" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md transition-all">
                <Package className="mr-3 h-4 w-4" /> Insumos
              </TabsTrigger>
              <TabsTrigger value="expenses" className="rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md transition-all">
                <Receipt className="mr-3 h-4 w-4" /> Gastos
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
                      <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">SKU / ID</TableHead>
                      <TableHead className="font-black text-[10px] uppercase tracking-widest">Insumo</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Costo Ref.</TableHead>
                      <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Stock Actual</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {suppliesLoading ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredSupplies.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-32 text-slate-400 font-bold italic">Sin activos registrados en bodega.</TableCell></TableRow>
                    ) : filteredSupplies.map((p) => (
                      <TableRow key={p.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                        <TableCell className="font-mono text-[10px] font-black text-primary px-10 py-6 uppercase">{p.sku}</TableCell>
                        <TableCell className="font-black text-xs uppercase text-slate-700">{p.name}</TableCell>
                        <TableCell className="text-right font-black text-slate-400 text-sm">{formatCurrencyDetailed(p.price || 0)}</TableCell>
                        <TableCell className="text-right px-10">
                          <div className="flex flex-col items-end">
                            <span className={cn("font-black text-lg tracking-tighter", Number(p.stock) < 10 ? "text-destructive" : "text-slate-900")}>
                              {p.stock} {p.unit}
                            </span>
                            {Number(p.stock) < 10 && <span className="text-[7px] text-destructive font-black uppercase animate-pulse">Stock Crítico</span>}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="expenses" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex justify-between items-center px-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-primary" />
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Registro de Egresos Auditados</p>
                </div>
                {!isSupport && (
                  <Button 
                    className="bg-primary hover:bg-primary/90 h-12 rounded-xl px-8 font-black text-[9px] uppercase tracking-widest shadow-lg shadow-primary/20"
                    onClick={() => setIsExpenseOpen(true)}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Nuevo Gasto
                  </Button>
                )}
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
                          <Badge variant="outline" className="text-[8px] font-black uppercase px-3 py-1 border-slate-200 text-slate-500 rounded-full">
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
              <div className="flex items-center gap-4">
                <BrainCircuit className="h-8 w-8 text-primary" />
                <h3 className="font-black uppercase text-[11px] tracking-[0.3em] text-white">Cero Monitor</h3>
              </div>
              <div className="space-y-6">
                <p className="text-sm font-bold italic leading-relaxed text-slate-300 uppercase">
                  {isSupport ? '"Soberanía Global: Supervisando activos y egresos en toda la red Aurora OS."' : `"Estado de sede ${effectiveVenueName} bajo vigilancia técnica. El ROI se actualiza por cada egreso registrado."`}
                </p>
                <div className="pt-6 border-t border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Insumos Críticos</span>
                    <span className="text-xs font-black text-primary">{supplies?.filter(s => Number(s.stock) < 10).length || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Egreso Mensual</span>
                    <span className="text-xs font-black text-destructive">
                      -{formatCurrencyDetailed(expenses?.reduce((acc, e) => acc + (Number(e.amount) || 0), 0) || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8 bg-slate-50/30">
            <CardHeader className="p-0 pb-6">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-900">Ayuda Contextual</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              <div className="flex gap-4">
                <div className="h-8 w-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                  <Wrench className="h-4 w-4 text-primary" />
                </div>
                <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase">
                  Registra mantenimientos preventivos para evitar paros técnicos en cocina.
                </p>
              </div>
              <div className="flex gap-4">
                <div className="h-8 w-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                  <Package className="h-4 w-4 text-secondary" />
                </div>
                <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase">
                  Las compras de insumos actualizan el promedio ponderado del inventario.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
