
"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  UtensilsCrossed,
  LayoutGrid,
  ChefHat,
  Loader2,
  BrainCircuit,
  User,
  MessageSquare,
  Printer,
  X,
  Clock,
  ClipboardList,
  AlertCircle,
  CreditCard,
  Banknote,
  Smartphone,
  Receipt,
  CheckCircle2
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
import { useLanguage } from "@/context/language-context"
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, where, orderBy, addDoc, doc, updateDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  notes?: string
}

export default function POSPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeCategory, setActiveCategory] = useState("Todos")
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [isFinishing, setIsFinishing] = useState(false)
  const [activeTab, setActiveTab] = useState("menu")
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Datafono' | 'Nequi'>('Efectivo')
  const [selectedOrderForBilling, setSelectedOrderForBilling] = useState<any>(null)

  const categories = ["Todos", "Entradas", "Platos Fuertes", "Bebidas", "Postres"]

  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);

  const role = profile?.role || (isSuperUser ? 'SUPPORT' : 'WAITER');
  const isCashier = role === 'CASHIER' || role === 'ADMIN' || role === 'SUPPORT';
  const isWaiter = role === 'WAITER' || role === 'ADMIN' || role === 'SUPPORT';
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = profile?.assignedVenue || 'Sede Central';

  // Set initial tab from query param
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'billing' && isCashier) {
      setActiveTab('billing');
    } else if (tabParam === 'menu' && isWaiter) {
      setActiveTab('menu');
    } else {
      // Fallback based on role
      setActiveTab(isWaiter ? 'menu' : 'billing');
    }
  }, [searchParams, isCashier, isWaiter]);

  // Queries
  const menuQuery = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(collection(db, "menu"), where("businessId", "==", effectiveBusinessId))
  }, [db, effectiveBusinessId])

  const openOrdersQuery = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(
      collection(db, "orders"),
      where("businessId", "==", effectiveBusinessId),
      where("status", "==", "Open")
    )
  }, [db, effectiveBusinessId])

  const { data: rawMenu, isLoading: menuLoading } = useCollection(menuQuery)
  const { data: openOrders, isLoading: ordersLoading } = useCollection(openOrdersQuery)

  const menuItems = rawMenu ? [...rawMenu].sort((a, b) => (a.name || "").localeCompare(b.name || "")) : [];
  const filteredMenu = menuItems.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = activeCategory === "Todos" || item.category === activeCategory
    return matchesSearch && matchesCategory
  })

  const addToCart = (item: any) => {
    if (!item.available) {
      toast({ variant: "destructive", title: "Agotado", description: "Plato no disponible." })
      return
    }
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), quantity: 1 }]
    })
  }

  const handleSendToKitchen = async () => {
    if (!db || cart.length === 0 || !selectedTable || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Acción Requerida", description: "Selecciona una mesa y platos." })
      return
    }
    setIsFinishing(true)
    try {
      await addDoc(collection(db, "orders"), {
        tableNumber: selectedTable,
        items: cart,
        total: cart.reduce((acc, i) => acc + (i.price * i.quantity), 0) * 1.15, // Con impuesto
        status: "Open",
        createdAt: new Date().toISOString(),
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        waiterName: user?.displayName || user?.email?.split('@')[0] || 'Sistema'
      })
      toast({ title: "Comanda Enviada", description: `Mesa ${selectedTable} en preparación.` })
      setCart([])
      setSelectedTable(null)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  const handleFinalizeInvoice = async () => {
    if (!db || !selectedOrderForBilling || !effectiveBusinessId) return
    setIsFinishing(true)
    try {
      const invoiceData = {
        orderId: selectedOrderForBilling.id,
        tableNumber: selectedOrderForBilling.tableNumber,
        customerName: selectedOrderForBilling.customerName || "Consumidor Final",
        items: selectedOrderForBilling.items,
        total: selectedOrderForBilling.total,
        paymentMethod: paymentMethod,
        timestamp: new Date().toISOString(),
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        cashierEmail: user?.email
      }

      await addDoc(collection(db, "invoices"), invoiceData)
      await updateDoc(doc(db, "orders", selectedOrderForBilling.id), { status: "Closed" })

      toast({ title: "Venta Finalizada", description: "Factura registrada y stock auditado." })
      setSelectedOrderForBilling(null)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  const total = subtotal * 1.15

  return (
    <div className="flex flex-col lg:flex-row h-full lg:h-[calc(100vh-64px)] bg-white font-body overflow-auto lg:overflow-hidden">
      <div className="flex-1 p-4 md:p-8 flex flex-col gap-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
            <div>
              <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-3">
                <ClipboardList className="h-7 w-7 text-primary" />
                {activeTab === 'menu' ? t.nav.waiterOrders : t.nav.pos} • {effectiveVenueName}
              </h1>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">V3.0 • Protocolo de Alto Rendimiento</p>
            </div>
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full md:w-80 border border-slate-100">
              {isWaiter && (
                <TabsTrigger value="menu" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm flex-1">
                  Comandas
                </TabsTrigger>
              )}
              {isCashier && (
                <TabsTrigger value="billing" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm flex-1">
                  Caja
                </TabsTrigger>
              )}
            </TabsList>
          </div>

          <TabsContent value="menu" className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col gap-4">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Buscar platos o bebidas..." 
                  className="pl-12 h-14 rounded-[1.5rem] bg-slate-50 border-none shadow-none text-sm font-bold"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-1.5 bg-slate-50 p-1.5 rounded-[1.5rem] border border-slate-100 overflow-x-auto no-scrollbar">
                {categories.map(cat => (
                  <Button key={cat} variant={activeCategory === cat ? "default" : "ghost"} size="sm" className="text-[10px] font-black uppercase tracking-widest h-10 px-6 rounded-[1rem] whitespace-nowrap" onClick={() => setActiveCategory(cat)}>
                    {cat}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 py-4 px-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 shadow-sm overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-2 shrink-0">
                <LayoutGrid className="h-4 w-4 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Mesa</span>
              </div>
              <div className="flex gap-2">
                {["1", "2", "3", "4", "5", "Bar"].map(table => (
                  <Button key={table} variant={selectedTable === table ? "default" : "outline"} size="sm" className="w-12 h-10 text-[10px] font-black shadow-none rounded-xl" onClick={() => setSelectedTable(table)}>
                    {table}
                  </Button>
                ))}
              </div>
            </div>

            <ScrollArea className="h-[calc(100vh-450px)]">
              {menuLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="font-black text-primary uppercase text-[10px] tracking-widest">Sincronizando Carta...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-20">
                  {filteredMenu.map(item => (
                    <Card 
                      key={item.id} 
                      className={cn(
                        "cursor-pointer group overflow-hidden border-slate-100 rounded-[2rem] shadow-lg hover:shadow-2xl transition-all duration-500",
                        !item.available && "opacity-50 grayscale"
                      )} 
                      onClick={() => addToCart(item)}
                    >
                      <div className="aspect-[4/3] relative overflow-hidden">
                        <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/400/300`} alt={item.name} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700" />
                        <div className="absolute top-3 right-3">
                          <Badge className="bg-white text-primary font-black px-4 py-1.5 shadow-xl border-none rounded-full text-xs">{formatCurrencyDetailed(item.price)}</Badge>
                        </div>
                      </div>
                      <CardContent className="p-4 md:p-6 bg-white">
                        <p className="font-black text-sm text-slate-900 uppercase tracking-tight line-clamp-1">{item.name}</p>
                        <p className="text-[9px] uppercase tracking-widest text-slate-400 font-black mt-2">{item.category}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="billing" className="space-y-6 animate-in slide-in-from-right duration-500">
            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white space-y-4 shadow-2xl relative overflow-hidden mb-8">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="flex items-center gap-3"><Receipt className="h-6 w-6 text-primary" /><h3 className="text-xl font-black uppercase tracking-tighter">Liquidación de Mesas</h3></div>
              <p className="text-sm font-bold italic text-slate-400 max-w-md">Selecciona una comanda abierta para procesar el pago y liberar el stock.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ordersLoading ? (
                <div className="col-span-full flex flex-col items-center py-20 gap-4">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="font-black text-primary uppercase text-[10px] tracking-widest">Consultando Comandas Abiertas...</p>
                </div>
              ) : openOrders?.length === 0 ? (
                <div className="col-span-full py-32 text-center border-4 border-dashed rounded-[3rem] bg-slate-50/50">
                  <ChefHat className="h-16 w-16 mx-auto mb-6 opacity-10 text-slate-400" />
                  <p className="text-slate-300 font-black uppercase text-xs tracking-widest">No hay comandas pendientes de cobro</p>
                </div>
              ) : openOrders?.map(order => (
                <Card 
                  key={order.id} 
                  className={cn(
                    "rounded-[2rem] border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer group",
                    selectedOrderForBilling?.id === order.id ? "ring-4 ring-primary ring-offset-4" : ""
                  )}
                  onClick={() => setSelectedOrderForBilling(order)}
                >
                  <CardHeader className="bg-slate-50/50 p-8 border-b border-slate-100 flex flex-row justify-between items-center">
                    <div>
                      <CardTitle className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Mesa #{order.tableNumber}</CardTitle>
                      <p className="text-[9px] font-black uppercase text-slate-400 mt-1 flex items-center gap-2">
                        <Clock className="h-3 w-3" /> {new Date(order.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <Badge className="bg-orange-500 text-white font-black text-[8px] px-3 py-1 rounded-full uppercase">Abierta</Badge>
                  </CardHeader>
                  <CardContent className="p-8">
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total a Pagar</p>
                        <p className="text-3xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(order.total)}</p>
                      </div>
                      <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-primary transition-all">
                        <Plus className="h-6 w-6 text-slate-200 group-hover:text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Card className="w-full lg:w-[480px] rounded-none border-y-0 border-x-0 lg:border-l-slate-100 flex flex-col shadow-2xl bg-white lg:h-full">
        <CardHeader className="border-b bg-slate-50/50 py-6 px-6 md:px-10">
          <CardTitle className="flex items-center gap-3 text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tighter">
            {activeTab === 'menu' ? <ShoppingCart className="h-6 w-6 text-primary" /> : <Receipt className="h-6 w-6 text-primary" />}
            {activeTab === 'menu' ? 'Nueva Comanda' : 'Resumen de Cobro'}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full">
            {activeTab === 'menu' ? (
              <div className="p-0">
                <div className="p-6 md:p-8 bg-slate-900 mx-4 mt-6 rounded-[1.8rem] text-white space-y-4">
                   <div className="flex items-center gap-3"><BrainCircuit className="h-5 w-5 text-primary" /><span className="text-[9px] font-black uppercase tracking-widest text-primary">IA Cero Monitor</span></div>
                   <div className="text-[10px] font-bold italic text-slate-300">"Cada plato enviado a cocina genera un log de trazabilidad para el inventario diario."</div>
                </div>
                {cart.length === 0 ? (
                  <div className="py-20 text-center px-10">
                    <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 text-slate-100" />
                    <p className="text-[10px] font-black uppercase text-slate-300 tracking-widest leading-relaxed">Selecciona una mesa y añade platos de la carta.</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="p-6 md:p-8 hover:bg-slate-50 transition-colors border-b border-slate-50">
                      <div className="flex justify-between items-start mb-4">
                        <p className="font-black text-xs md:text-sm text-slate-900 uppercase tracking-tight">{item.name}</p>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-200" onClick={() => setCart(prev => prev.filter(i => i.id !== item.id))}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center bg-white rounded-2xl border border-slate-100 p-1 shadow-sm">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i))}><Minus className="h-3 w-3" /></Button>
                          <span className="w-10 text-center text-xs font-black text-primary">{item.quantity}</span>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))}><Plus className="h-3 w-3" /></Button>
                        </div>
                        <p className="font-black text-slate-900 text-lg md:text-xl tracking-tighter">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="p-0">
                {!selectedOrderForBilling ? (
                  <div className="py-20 text-center px-10">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 text-slate-100" />
                    <p className="text-[10px] font-black uppercase text-slate-300 tracking-widest leading-relaxed">Selecciona una mesa a la izquierda para procesar el pago.</p>
                  </div>
                ) : (
                  <div className="p-8 space-y-10">
                    <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-2">Método de Pago</p>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: 'Efectivo', icon: Banknote },
                          { id: 'Datafono', icon: CreditCard },
                          { id: 'Nequi', icon: Smartphone }
                        ].map(m => (
                          <Button 
                            key={m.id}
                            variant={paymentMethod === m.id ? "default" : "outline"}
                            className="flex flex-col h-24 rounded-2xl gap-2 font-black text-[9px] uppercase tracking-tighter"
                            onClick={() => setPaymentMethod(m.id as any)}
                          >
                            <m.icon className="h-6 w-6" />
                            {m.id}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-2">Detalle de Comanda</p>
                      <div className="space-y-4">
                        {selectedOrderForBilling.items.map((item: any, idx: number) => (
                          <div key={idx} className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <span className="h-6 w-6 rounded-lg bg-slate-50 flex items-center justify-center text-[10px] font-black text-slate-400">{item.quantity}</span>
                              <span className="text-xs font-bold text-slate-700 uppercase">{item.name}</span>
                            </div>
                            <span className="text-xs font-black text-slate-900">{formatCurrencyDetailed(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 md:p-10 bg-slate-50/50 flex flex-col gap-6">
          <div className="w-full space-y-3">
            <div className="flex justify-between text-3xl md:text-5xl font-black text-primary pt-6 border-t-4 border-primary/10 tracking-tighter">
              <span className="text-sm md:text-xl mt-1 uppercase">Total</span>
              <span>{formatCurrencyDetailed(activeTab === 'menu' ? total : (selectedOrderForBilling?.total || 0))}</span>
            </div>
          </div>
          {activeTab === 'menu' ? (
            <Button 
              className="w-full h-16 md:h-20 bg-primary hover:bg-primary/90 rounded-2xl font-black uppercase text-xs md:text-sm tracking-[0.2em] shadow-2xl" 
              disabled={cart.length === 0 || !selectedTable || isFinishing} 
              onClick={handleSendToKitchen}
            >
              {isFinishing ? <Loader2 className="animate-spin h-6 w-6" /> : <><ChefHat className="mr-3 h-6 w-6" /> Enviar a Cocina</>}
            </Button>
          ) : (
            <Button 
              className="w-full h-16 md:h-20 bg-emerald-500 hover:bg-emerald-600 rounded-2xl font-black uppercase text-xs md:text-sm tracking-[0.2em] shadow-2xl" 
              disabled={!selectedOrderForBilling || isFinishing} 
              onClick={handleFinalizeInvoice}
            >
              {isFinishing ? <Loader2 className="animate-spin h-6 w-6" /> : <><CheckCircle2 className="mr-3 h-6 w-6" /> Facturar y Cerrar</>}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}
