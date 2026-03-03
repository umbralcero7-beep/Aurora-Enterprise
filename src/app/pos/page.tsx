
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
  LayoutGrid,
  Sparkles,
  Printer,
  Calculator,
  ArrowLeftRight,
  Utensils,
  Plus,
  Minus,
  Trash2,
  ChevronRight,
  Zap,
  ShoppingBag,
  BrainCircuit,
  ChevronUp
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, where, addDoc, doc, updateDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { cn, formatCurrencyDetailed } from "@/lib/utils"

// Carta Aurora Precargada para Respaldo Demo
const DEFAULT_MENU = [
  { id: 'p1', name: 'Hamburguesa Aurora', price: 35000, category: 'Platos Fuertes', available: true, imageUrl: 'https://picsum.photos/seed/aurora_h1/200/200' },
  { id: 'p2', name: 'Empanadas de Carne (3)', price: 15000, category: 'Entradas', available: true, imageUrl: 'https://picsum.photos/seed/aurora_e1/200/200' },
  { id: 'p3', name: 'Limonada de Coco', price: 12000, category: 'Bebidas', available: true, imageUrl: 'https://picsum.photos/seed/aurora_l1/200/200' },
  { id: 'p4', name: 'Cerveza Club Colombia', price: 10000, category: 'Bebidas', available: true, imageUrl: 'https://picsum.photos/seed/aurora_b1/200/200' },
  { id: 'p5', name: 'Torta de Chocolate', price: 14000, category: 'Postres', available: true, imageUrl: 'https://picsum.photos/seed/aurora_c1/200/200' },
]

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

export default function POSPage() {
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [activeTab, setActiveTab] = useState("direct") // "direct" o "tables"
  const [selectedOrder, setSelectedOrder] = useState<any>(null) // Para órdenes de mesas
  const [directCart, setDirectCart] = useState<CartItem[]>([]) // Para venta rápida
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Datafono' | 'Nequi'>('Efectivo')
  const [isFinishing, setIsFinishing] = useState(false)
  const [menuSearch, setMenuSearch] = useState("")
  const [showCheckoutMobile, setShowCheckoutMobile] = useState(false)
  const [cashReceived, setCashAmount] = useState<number>(0)
  const [activeCategory, setActiveCategory] = useState("Todos")

  const categories = ["Todos", "Entradas", "Platos Fuertes", "Bebidas", "Postres"]

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);
  
  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com';
  
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = profile?.assignedVenue || 'Sede Central';

  // --- CONSULTAS ---
  const openOrdersQuery = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(collection(db, "orders"), where("businessId", "==", effectiveBusinessId))
  }, [db, effectiveBusinessId])

  const menuQuery = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(collection(db, "menu"), where("businessId", "==", effectiveBusinessId))
  }, [db, effectiveBusinessId])

  const { data: allOrders } = useCollection(openOrdersQuery)
  const { data: dbMenu, isLoading: menuLoading } = useCollection(menuQuery)

  const activeOrders = useMemo(() => {
    if (!allOrders) return []
    return allOrders.filter(o => ["Open", "Preparing", "Ready"].includes(o.status))
  }, [allOrders])

  const activeMenu = (dbMenu && dbMenu.length > 0) ? dbMenu : DEFAULT_MENU;

  const filteredMenu = activeMenu.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(menuSearch.toLowerCase())
    const matchesCategory = activeCategory === "Todos" || item.category === activeCategory
    return matchesSearch && matchesCategory
  })

  // Mapeo de mesas
  const tables = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]
  const tableData = useMemo(() => {
    const map: Record<string, any> = {}
    activeOrders.forEach(order => { map[order.tableNumber] = order })
    return map
  }, [activeOrders])

  // --- LÓGICA ---
  const addToDirectCart = (item: any) => {
    if (item.available === false) {
      toast({ variant: "destructive", title: "Agotado", description: "Plato no disponible." })
      return
    }
    // Al añadir algo directo, quitamos la selección de mesa para enfocarnos en la venta rápida
    setSelectedOrder(null)
    setDirectCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), quantity: 1 }]
    })
    toast({ title: "Agregado", description: item.name, duration: 500 })
  }

  const updateDirectQty = (id: string, delta: number) => {
    setDirectCart(prev => prev.map(i => 
      i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i
    ))
  }

  const selectOrder = (order: any) => {
    setSelectedOrder(order)
    setDirectCart([]) 
    setCashAmount(0)
    setShowCheckoutMobile(true)
  }

  const handleFinalizeInvoice = async () => {
    if (!db || !effectiveBusinessId) return
    
    const isDirect = directCart.length > 0
    const cartToProcess = isDirect ? directCart : (selectedOrder?.items || [])
    const totalToProcess = isDirect ? directCart.reduce((acc, i) => acc + (i.price * i.quantity), 0) * 1.15 : selectedOrder.total

    if (cartToProcess.length === 0) {
      toast({ variant: "destructive", title: "Caja Vacía", description: "Selecciona productos o una mesa." })
      return
    }

    setIsFinishing(true)
    try {
      await addDoc(collection(db, "invoices"), {
        orderId: isDirect ? "direct-sale" : selectedOrder.id,
        orderNumber: isDirect ? `DIR-${Date.now().toString().slice(-4)}` : (selectedOrder.orderNumber || 'S/N'),
        tableNumber: isDirect ? "PARA LLEVAR" : selectedOrder.tableNumber,
        customerName: "Consumidor Final",
        items: cartToProcess,
        subtotal: totalToProcess / 1.15,
        tax: totalToProcess - (totalToProcess / 1.15),
        total: totalToProcess,
        paymentMethod: paymentMethod,
        timestamp: new Date().toISOString(),
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        cashierName: (profile?.displayName || user?.email?.split('@')[0] || 'CAJERO').toUpperCase()
      })
      
      if (!isDirect && selectedOrder) {
        await updateDoc(doc(db, "orders", selectedOrder.id), { status: "Closed" })
      }

      toast({ title: "¡Venta Exitosa!", description: "Transacción auditada y registrada." })
      setSelectedOrder(null)
      setDirectCart([])
      setShowCheckoutMobile(false)
      setCashAmount(0)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  const currentTotal = directCart.length > 0 
    ? directCart.reduce((acc, i) => acc + (i.price * i.quantity), 0) * 1.15 
    : (selectedOrder?.total || 0)

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 h-svh bg-white font-body overflow-hidden">
      
      {/* 🛠️ 1. PANEL PRINCIPAL: MENU O MESAS */}
      <div className={cn(
        "lg:col-span-8 flex flex-col h-full bg-slate-50/50 overflow-hidden relative",
        showCheckoutMobile ? "hidden lg:flex" : "flex"
      )}>
        <div className="p-6 md:p-8 bg-white border-b shadow-sm shrink-0 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 uppercase flex items-center gap-3">
                <Receipt className="h-6 w-6 text-primary" />
                Terminal de Cobro
              </h1>
              <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary mt-1">{effectiveVenueName}</Badge>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
              <TabsList className="bg-slate-100 rounded-xl p-1 h-12">
                <TabsTrigger value="direct" className="rounded-lg font-black text-[9px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm px-6">
                  <ShoppingBag className="mr-2 h-3 w-3" /> Venta Rápida
                </TabsTrigger>
                <TabsTrigger value="tables" className="rounded-lg font-black text-[9px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm px-6">
                  <LayoutGrid className="mr-2 h-3 w-3" /> Plano Salón
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <Tabs value={activeTab} className="h-full">
            <TabsContent value="direct" className="m-0 p-6 md:p-8 space-y-8 animate-in fade-in duration-500">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 w-full md:w-auto">
                  {categories.map(cat => (
                    <Button 
                      key={cat} 
                      variant={activeCategory === cat ? "default" : "outline"} 
                      className={cn(
                        "rounded-full font-black text-[8px] uppercase px-5 h-9 whitespace-nowrap border-none",
                        activeCategory === cat ? "bg-primary text-white" : "bg-white text-slate-400"
                      )}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {cat}
                    </Button>
                  ))}
                </div>
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                  <Input 
                    placeholder="Buscar plato..." 
                    className="pl-10 h-11 rounded-xl bg-white border-none font-bold text-xs shadow-sm"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 pb-32">
                {menuLoading ? (
                  <div className="col-span-full py-20 text-center"><Loader2 className="animate-spin h-8 w-8 mx-auto opacity-20" /></div>
                ) : filteredMenu.map(item => (
                  <Card 
                    key={item.id} 
                    className={cn(
                      "rounded-3xl border-none shadow-sm hover:shadow-xl transition-all cursor-pointer group active:scale-95 overflow-hidden bg-white",
                      !item.available && "opacity-40 grayscale pointer-events-none"
                    )}
                    onClick={() => addToDirectCart(item)}
                  >
                    <div className="aspect-square relative overflow-hidden bg-slate-100">
                      <img src={item.imageUrl} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500" alt={item.name} />
                      <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                    </div>
                    <CardContent className="p-4">
                      <p className="font-black text-[10px] text-slate-900 uppercase truncate mb-1">{item.name}</p>
                      <p className="text-[10px] font-black text-primary">{formatCurrencyDetailed(item.price)}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="tables" className="m-0 p-6 md:p-8 animate-in fade-in duration-500">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                {tables.map(num => {
                  const order = tableData[num]
                  const status = !order ? 'free' : (order.status === 'Ready' ? 'ready' : 'occupied')
                  return (
                    <Card 
                      key={num} 
                      className={cn(
                        "rounded-[2.5rem] border-2 transition-all cursor-pointer h-44 flex flex-col justify-center items-center gap-2 group active:scale-95",
                        status === 'free' ? "bg-white border-slate-100" : 
                        status === 'ready' ? "bg-amber-50 border-amber-400 shadow-lg" : 
                        "bg-emerald-50 border-emerald-500 shadow-lg",
                        selectedOrder?.tableNumber === num ? "ring-4 ring-primary/30 border-primary" : ""
                      )}
                      onClick={() => status !== 'free' && selectOrder(order)}
                    >
                      <div className={cn(
                        "h-14 w-14 rounded-full flex items-center justify-center text-lg font-black mb-1",
                        status === 'free' ? "bg-slate-100 text-slate-400" : 
                        status === 'ready' ? "bg-amber-400 text-white" : "bg-emerald-500 text-white"
                      )}>
                        {num}
                      </div>
                      <span className={cn("text-[8px] font-black uppercase tracking-widest", 
                        status === 'free' ? "text-slate-300" : status === 'ready' ? "text-amber-600" : "text-emerald-600"
                      )}>
                        {status === 'free' ? 'Disponible' : status === 'ready' ? 'Listo Cobro' : 'Ocupada'}
                      </span>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>
          </Tabs>
        </ScrollArea>

        {/* 📱 BARRA DE TOTAL MÓVIL (VENTA RÁPIDA) */}
        {directCart.length > 0 && !showCheckoutMobile && (
          <div className="lg:hidden fixed bottom-6 left-6 right-6 z-50 animate-in slide-in-from-bottom-10 duration-500">
            <Button 
              onClick={() => setShowCheckoutMobile(true)}
              className="w-full h-16 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl shadow-2xl flex justify-between px-8 group active:scale-95"
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                  <ShoppingCart className="h-6 w-6 text-primary" />
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-[8px] font-black h-5 w-5 rounded-full flex items-center justify-center border-2 border-slate-900">{directCart.length}</span>
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Proceder al Cobro</span>
                  <span className="text-lg font-black text-white tracking-tighter">{formatCurrencyDetailed(currentTotal)}</span>
                </div>
              </div>
              <ChevronUp className="h-5 w-5 text-slate-500 animate-bounce" />
            </Button>
          </div>
        )}
      </div>

      {/* 🧾 2. PANEL DERECHO: FACTURACIÓN */}
      <Card className={cn(
        "lg:col-span-4 rounded-none border-none lg:border-l flex flex-col shadow-2xl bg-white z-30",
        showCheckoutMobile ? "fixed inset-0 h-full w-full" : "hidden lg:flex"
      )}>
        <CardHeader className="bg-slate-900 text-white p-6 flex flex-row justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <Receipt className="h-6 w-6 text-primary" />
            <div>
              <CardTitle className="text-xl font-black uppercase tracking-tighter">
                {directCart.length > 0 ? "Venta Rápida" : `Mesa ${selectedOrder?.tableNumber || '?'}`}
              </CardTitle>
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">Protocolo Fiscal Aurora</p>
            </div>
          </div>
          <Button variant="ghost" className="lg:hidden text-white/50 hover:text-white" onClick={() => setShowCheckoutMobile(false)}><X className="h-6 w-6" /></Button>
        </CardHeader>

        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col bg-slate-50/20">
          <ScrollArea className="flex-1">
            <div className="divide-y divide-slate-100">
              <div className="p-6 bg-white space-y-4">
                <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest border-b pb-2 flex justify-between">
                  <span>Productos en Comanda</span>
                  {directCart.length > 0 && <button onClick={() => setDirectCart([])} className="text-destructive font-black">Vaciar</button>}
                </p>
                
                {(directCart.length === 0 && !selectedOrder) ? (
                  <div className="py-20 text-center opacity-20 flex flex-col items-center gap-4">
                    <Utensils className="h-10 w-10" />
                    <p className="font-black uppercase text-[10px]">Esperando selección...</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(directCart.length > 0 ? directCart : selectedOrder.items).map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center group">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center bg-slate-50 rounded-lg p-0.5 border">
                            {directCart.length > 0 && (
                              <button onClick={() => updateDirectQty(item.id, -1)} className="h-5 w-5 flex items-center justify-center text-slate-400"><Minus className="h-3 w-3" /></button>
                            )}
                            <span className="w-6 text-center text-[10px] font-black">{item.quantity}</span>
                            {directCart.length > 0 && (
                              <button onClick={() => updateDirectQty(item.id, 1)} className="h-5 w-5 flex items-center justify-center text-slate-400"><Plus className="h-3 w-3" /></button>
                            )}
                          </div>
                          <p className="font-black text-[11px] text-slate-900 uppercase truncate max-w-[150px]">{item.name}</p>
                        </div>
                        <p className="font-black text-slate-900 text-sm tracking-tighter">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* MÉTODOS DE PAGO: SIEMPRE VISIBLES SI HAY ITEMS */}
              {(directCart.length > 0 || selectedOrder) && (
                <>
                  <div className="p-8 space-y-6">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Método de Recaudo</p>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'Efectivo', icon: Banknote, color: 'bg-emerald-500' },
                        { id: 'Datafono', icon: CreditCard, color: 'bg-blue-500' },
                        { id: 'Nequi', icon: Smartphone, color: 'bg-purple-500' }
                      ].map(m => (
                        <button 
                          key={m.id} 
                          className={cn(
                            "flex flex-col items-center justify-center h-20 rounded-[1.5rem] gap-2 border-2 transition-all active:scale-90",
                            paymentMethod === m.id ? `border-slate-900 ${m.color} text-white shadow-xl` : "bg-white text-slate-400 border-slate-100"
                          )}
                          onClick={() => setPaymentMethod(m.id as any)}
                        >
                          <m.icon className="h-5 w-5" />
                          <span className="font-black text-[8px] uppercase tracking-tighter">{m.id}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'Efectivo' && (
                    <div className="p-8 space-y-4 bg-emerald-50/30">
                      <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest flex items-center gap-2">
                        <Calculator className="h-3 w-3" /> Cambio Efectivo
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {[10000, 20000, 50000, 100000].map(amt => (
                          <Button key={amt} variant="outline" className="h-10 bg-white border-emerald-100 rounded-lg text-[9px] font-black text-emerald-600" onClick={() => setCashAmount(amt)}>
                            ${(amt/1000)}k
                          </Button>
                        ))}
                      </div>
                      {cashReceived > 0 && (
                        <div className="flex justify-between items-center pt-2 border-t border-emerald-100 mt-4">
                          <span className="text-[10px] font-black uppercase text-slate-400">Vuelto:</span>
                          <span className="text-xl font-black text-emerald-600 tracking-tighter">
                            {formatCurrencyDetailed(Math.max(0, cashReceived - currentTotal))}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="p-8">
                    <div className="bg-slate-900 rounded-[2rem] p-6 text-white space-y-3 relative overflow-hidden shadow-2xl border border-white/5">
                      <div className="flex items-center gap-3 relative z-10"><BrainCircuit className="h-5 w-5 text-primary" /><span className="text-[9px] font-black uppercase text-primary">Cero Checkout Audit</span></div>
                      <p className="text-[10px] font-black italic text-slate-400 uppercase leading-relaxed relative z-10">
                        "Verifica los platos antes del cierre fiscal. El ERP se actualizará al confirmar el pago."
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-6 md:p-8 bg-white border-t flex flex-col gap-6 shrink-0">
          <div className="w-full flex justify-between items-end border-b pb-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total a Pagar</span>
              <span className="text-[8px] font-bold text-slate-300 uppercase">Inc. IVA 15%</span>
            </div>
            <span className="text-4xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(currentTotal)}</span>
          </div>
          <div className="grid grid-cols-4 gap-3 w-full">
            <Button 
              className="col-span-3 h-20 bg-primary hover:bg-primary/90 text-white rounded-[1.8rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-primary/20 transition-all active:scale-95 disabled:bg-slate-100 disabled:text-slate-300"
              disabled={currentTotal === 0 || isFinishing}
              onClick={handleFinalizeInvoice}
            >
              {isFinishing ? <Loader2 className="animate-spin h-8 w-8" /> : <><CheckCircle2 className="mr-3 h-8 w-8" /> Cobrar y Cerrar</>}
            </Button>
            <Button 
              variant="outline"
              className="h-20 border-slate-100 rounded-[1.8rem] hover:bg-slate-50 transition-all group"
              disabled={currentTotal === 0}
              onClick={() => toast({ title: "Ticket Fiscal", description: "Imprimiendo copia de control..." })}
            >
              <Printer className="h-8 w-8 text-slate-300 group-hover:text-primary transition-colors" />
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
