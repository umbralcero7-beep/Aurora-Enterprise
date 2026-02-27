"use client"

import { useState, useMemo } from "react"
import { 
  Search, 
  Loader2,
  Receipt,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle2,
  ShoppingCart,
  X,
  User,
  LayoutGrid,
  Divide,
  Sparkles,
  Printer,
  ChevronRight,
  Calculator,
  ArrowLeftRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Card, 
  CardContent, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, where, addDoc, doc, updateDoc, orderBy } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { cn, formatCurrencyDetailed } from "@/lib/utils"

// Definición de estados de mesa para el Mapa Visual
type TableStatus = 'free' | 'occupied' | 'ready' | 'dirty'

export default function POSPage() {
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Datafono' | 'Nequi'>('Efectivo')
  const [isFinishing, setIsFinishing] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [showCheckoutMobile, setShowCheckoutMobile] = useState(false)
  const [isSplitBilling, setIsSplitBilling] = useState(false)
  const [cashReceived, setCashAmount] = useState<number>(0)

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);
  const effectiveBusinessId = profile?.businessId || (user?.email?.toLowerCase() === 'umbralcero7@gmail.com' ? 'matu' : null);
  const effectiveVenueName = profile?.assignedVenue || 'Sede Central';

  const openOrdersQuery = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(
      collection(db, "orders"),
      where("businessId", "==", effectiveBusinessId),
      where("status", "in", ["Open", "Preparing", "Ready"]),
      orderBy("createdAt", "desc")
    )
  }, [db, effectiveBusinessId])

  const { data: orders, isLoading } = useCollection(openOrdersQuery)

  // Mapa de mesas fijo para el plano visual
  const tables = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "Bar 1", "Bar 2"]

  // Mapear órdenes a sus respectivas mesas
  const tableData = useMemo(() => {
    const map: Record<string, any> = {}
    orders?.forEach(order => {
      map[order.tableNumber] = order
    })
    return map
  }, [orders])

  const selectOrder = (order: any) => {
    if (!order) return
    setSelectedOrder(order)
    setCashAmount(0)
    if (window.innerWidth < 1024) {
      setShowCheckoutMobile(true)
    }
  }

  const handleFinalizeInvoice = async () => {
    if (!db || !selectedOrder || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Error", description: "Selecciona una mesa para cobrar." })
      return
    }
    setIsFinishing(true)
    try {
      await addDoc(collection(db, "invoices"), {
        orderId: selectedOrder.id,
        tableNumber: selectedOrder.tableNumber,
        customerName: "Consumidor Final",
        items: selectedOrder.items,
        total: selectedOrder.total,
        paymentMethod: paymentMethod,
        timestamp: new Date().toISOString(),
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        cashierEmail: user?.email
      })
      
      await updateDoc(doc(db, "orders", selectedOrder.id), { status: "Closed" })

      toast({ title: "¡Venta Exitosa!", description: `Mesa ${selectedOrder.tableNumber} procesada.` })
      setSelectedOrder(null)
      setShowCheckoutMobile(false)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  const quickCashAmounts = [10000, 20000, 50000, 100000]

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 h-[calc(100vh-64px)] lg:h-screen bg-white font-body overflow-hidden">
      
      {/* 🛠️ 1. PANEL CENTRAL: MAPA DE MESAS */}
      <div className={cn(
        "lg:col-span-8 flex flex-col h-full transition-all duration-500 overflow-hidden bg-slate-50/50",
        showCheckoutMobile ? "hidden lg:flex" : "flex"
      )}>
        <div className="p-6 md:p-8 space-y-6 bg-white border-b shadow-sm shrink-0">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 uppercase flex items-center gap-3">
                <LayoutGrid className="h-6 w-6 text-primary" />
                Mapa de Mesas
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">{effectiveVenueName}</Badge>
                <div className="flex gap-2 ml-4">
                  <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-slate-200"/> <span className="text-[8px] font-black text-slate-400 uppercase">Libre</span></div>
                  <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-emerald-500"/> <span className="text-[8px] font-black text-slate-400 uppercase">Ocupada</span></div>
                  <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-amber-400"/> <span className="text-[8px] font-black text-slate-400 uppercase">Lista</span></div>
                </div>
              </div>
            </div>
            <div className="relative w-64 hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <Input 
                placeholder="Buscar mesa o mesero..." 
                className="pl-10 h-11 rounded-xl bg-slate-50 border-none font-bold text-xs"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-6 md:p-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="font-black text-primary uppercase text-[10px] tracking-widest">Sincronizando Plano...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6 pb-24">
              {tables.map(tableNum => {
                const order = tableData[tableNum]
                const status: TableStatus = !order ? 'free' : (order.status === 'Ready' ? 'ready' : 'occupied')
                
                return (
                  <Card 
                    key={tableNum} 
                    className={cn(
                      "rounded-[2.5rem] border-2 transition-all cursor-pointer overflow-hidden active:scale-95 group relative h-48 flex flex-col justify-center items-center gap-2",
                      status === 'free' ? "bg-white border-slate-100 hover:border-primary/20" : 
                      status === 'ready' ? "bg-amber-50 border-amber-400 shadow-xl shadow-amber-400/10" : 
                      "bg-emerald-50 border-emerald-500 shadow-xl shadow-emerald-500/10",
                      selectedOrder?.tableNumber === tableNum ? "ring-4 ring-primary/30 border-primary" : ""
                    )}
                    onClick={() => status !== 'free' && selectOrder(order)}
                  >
                    {status !== 'free' && (
                      <div className="absolute top-4 right-6 flex flex-col items-end">
                        <span className="text-[10px] font-black text-slate-900">{formatCurrencyDetailed(order.total)}</span>
                        <span className="text-[7px] font-black uppercase text-slate-400">{order.waiterName}</span>
                      </div>
                    )}
                    <div className={cn(
                      "h-16 w-16 rounded-full flex items-center justify-center text-xl font-black mb-1",
                      status === 'free' ? "bg-slate-100 text-slate-400" : 
                      status === 'ready' ? "bg-amber-400 text-white" : 
                      "bg-emerald-500 text-white"
                    )}>
                      {tableNum}
                    </div>
                    <span className={cn("text-[9px] font-black uppercase tracking-widest", 
                      status === 'free' ? "text-slate-300" : 
                      status === 'ready' ? "text-amber-600" : 
                      "text-emerald-600"
                    )}>
                      {status === 'free' ? 'Disponible' : status === 'ready' ? 'Listo para Cobro' : 'Ocupada'}
                    </span>
                  </Card>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* 🧾 2. PANEL DERECHO: DETALLE Y COBRO */}
      <Card className={cn(
        "lg:col-span-4 rounded-none border-none lg:border-l flex flex-col shadow-2xl bg-white transition-all duration-500 z-30",
        showCheckoutMobile ? "fixed inset-0 h-full w-full" : "hidden lg:flex"
      )}>
        <CardHeader className="bg-slate-900 text-white p-6 shrink-0">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Receipt className="h-6 w-6 text-primary" />
              <CardTitle className="text-xl font-black uppercase tracking-tighter">Cuenta Mesa {selectedOrder?.tableNumber || '?'}</CardTitle>
            </div>
            <Button variant="ghost" className="lg:hidden text-white" onClick={() => setShowCheckoutMobile(false)}>
              <X className="h-6 w-6" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col bg-slate-50/30">
          <ScrollArea className="flex-1">
            {!selectedOrder ? (
              <div className="py-32 text-center px-10 opacity-20 flex flex-col items-center gap-6">
                <div className="h-24 w-24 bg-slate-200 rounded-full flex items-center justify-center">
                  <ShoppingCart className="h-10 w-10 text-slate-400" />
                </div>
                <p className="font-black uppercase text-xs tracking-widest leading-relaxed">Selecciona una mesa activa<br/>para iniciar el cobro</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {/* Lista de Artículos */}
                <div className="p-6 bg-white space-y-4">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b pb-2 flex justify-between">
                    <span>Artículos Ordenados</span>
                    <span className="text-primary">Auditado por Cero</span>
                  </p>
                  {selectedOrder.items.map((item: any) => (
                    <div key={item.id} className="flex justify-between items-center py-1">
                      <div>
                        <p className="font-black text-[11px] text-slate-900 uppercase">{item.name}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">x{item.quantity}</p>
                      </div>
                      <p className="font-black text-slate-900 text-sm">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                {/* Métodos de Pago Táctiles */}
                <div className="p-8 space-y-6">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Método de Pago</p>
                    <Button 
                      variant="ghost" 
                      className={cn("h-8 rounded-lg text-[9px] font-black uppercase", isSplitBilling ? "text-primary bg-primary/10" : "text-slate-300")}
                      onClick={() => setIsSplitBilling(!isSplitBilling)}
                    >
                      <ArrowLeftRight className="h-3 w-3 mr-2" /> Dividir Cuenta
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'Efectivo', icon: Banknote },
                      { id: 'Datafono', icon: CreditCard },
                      { id: 'Nequi', icon: Smartphone }
                    ].map(m => (
                      <button 
                        key={m.id} 
                        className={cn(
                          "flex flex-col items-center justify-center h-20 rounded-[1.5rem] gap-2 border-2 transition-all active:scale-90",
                          paymentMethod === m.id ? "bg-primary text-white border-primary shadow-lg" : "bg-white text-slate-400 border-slate-100 hover:bg-slate-50"
                        )}
                        onClick={() => setPaymentMethod(m.id as any)}
                      >
                        <m.icon className="h-5 w-5" />
                        <span className="font-black text-[8px] uppercase tracking-tighter">{m.id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Calculadora de Efectivo */}
                {paymentMethod === 'Efectivo' && (
                  <div className="p-8 space-y-4 bg-primary/5">
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2">
                      <Calculator className="h-3 w-3" /> Cálculo de Vuelto
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {quickCashAmounts.map(amt => (
                        <Button 
                          key={amt} 
                          variant="outline" 
                          className="h-10 bg-white border-primary/10 rounded-lg text-[9px] font-black text-primary hover:bg-primary hover:text-white"
                          onClick={() => setCashAmount(amt)}
                        >
                          ${(amt/1000)}k
                        </Button>
                      ))}
                    </div>
                    {cashReceived > 0 && (
                      <div className="flex justify-between items-center pt-2">
                        <span className="text-[10px] font-black uppercase text-slate-400">Su Vuelto:</span>
                        <span className="text-xl font-black text-emerald-600 tracking-tighter">
                          {formatCurrencyDetailed(Math.max(0, cashReceived - selectedOrder.total))}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* IA Cero: Upselling Sugerido */}
                <div className="p-8">
                  <div className="bg-slate-900 rounded-[2rem] p-6 text-white space-y-4 shadow-xl border border-white/5 overflow-hidden relative">
                    <div className="absolute -right-4 -top-4 opacity-10">
                      <Sparkles className="h-20 w-24" />
                    </div>
                    <div className="flex items-center gap-3 relative z-10">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Cero Suggest</span>
                    </div>
                    <p className="text-[10px] font-black italic text-slate-300 leading-relaxed uppercase relative z-10">
                      "Detecto tickets promedio bajos. Sugerir un postre o digestivo para incrementar el ROI de esta mesa."
                    </p>
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-6 md:p-8 bg-white border-t flex flex-col gap-6 shrink-0">
          <div className="w-full flex justify-between items-end border-b pb-6">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Total a Recaudar</span>
            <span className="text-4xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(selectedOrder ? selectedOrder.total : 0)}</span>
          </div>
          <div className="grid grid-cols-4 gap-3 w-full">
            <Button 
              className="col-span-3 h-20 bg-primary hover:bg-primary/90 text-white rounded-[1.8rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 transition-all active:scale-95 flex gap-4"
              disabled={!selectedOrder || isFinishing}
              onClick={handleFinalizeInvoice}
            >
              {isFinishing ? <Loader2 className="animate-spin h-8 w-8" /> : <><CheckCircle2 className="h-8 w-8" /> Finalizar Cobro</>}
            </Button>
            <Button 
              variant="outline"
              className="h-20 border-slate-100 rounded-[1.8rem] hover:bg-slate-50 transition-all"
              disabled={!selectedOrder}
              onClick={() => toast({ title: "Imprimiendo...", description: "Copia de control generada." })}
            >
              <Printer className="h-8 w-8 text-slate-300" />
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
