"use client"

import { useState, useEffect, useMemo } from "react"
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
  CheckCircle2,
  ArrowRightLeft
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
import { collection, query, where, orderBy, addDoc, doc, updateDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useLanguage } from "@/context/language-context"
import { format } from "date-fns"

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
  const [isTablesDialogOpen, setIsTablesDialogOpen] = useState(false)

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

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'billing' && isCashier) {
      setActiveTab('billing');
    } else if (tabParam === 'menu' && isWaiter) {
      setActiveTab('menu');
    } else {
      setActiveTab(isWaiter ? 'menu' : 'billing');
    }
  }, [searchParams, isCashier, isWaiter]);

  const menuQuery = useMemoFirebase(() => {
    if (!db) return null
    if (role === 'SUPPORT') return query(collection(db, "menu"))
    if (!effectiveBusinessId) return null
    return query(collection(db, "menu"), where("businessId", "==", effectiveBusinessId))
  }, [db, effectiveBusinessId, role])

  const openOrdersQuery = useMemoFirebase(() => {
    if (!db) return null
    if (role === 'SUPPORT') return query(collection(db, "orders"), where("status", "==", "Open"))
    if (!effectiveBusinessId) return null
    return query(
      collection(db, "orders"),
      where("businessId", "==", effectiveBusinessId),
      where("status", "==", "Open")
    )
  }, [db, effectiveBusinessId, role])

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

  const handlePrintInvoice = (invoice: any) => {
    const windowPrint = window.open('', '', 'width=600,height=600');
    if (windowPrint) {
      windowPrint.document.write(`
        <html>
          <head>
            <title>Factura Aurora</title>
            <style>
              body { font-family: 'Courier New', Courier, monospace; padding: 20px; color: #000; width: 300px; margin: 0 auto; }
              .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
              .title { font-size: 18px; font-weight: bold; }
              .details { margin-bottom: 15px; font-size: 13px; line-height: 1.4; }
              .items { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
              .items td { padding: 5px 0; font-size: 12px; vertical-align: top; }
              .total { text-align: right; font-size: 18px; font-weight: bold; border-top: 1px dashed #000; padding-top: 10px; }
              .footer { text-align: center; margin-top: 25px; font-size: 10px; opacity: 0.7; border-top: 1px solid #eee; padding-top: 10px; }
              @media print { body { margin: 0; padding: 10px; } }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="title">FACTURA DE VENTA</div>
              <div style="text-transform: uppercase; font-weight: bold; margin-top: 5px;">${invoice.assignedVenue || effectiveVenueName}</div>
              <div style="font-size: 10px; margin-top: 2px;">${format(new Date(), 'dd/MM/yyyy HH:mm')}</div>
            </div>
            <div class="details">
              <strong>CLIENTE:</strong> ${invoice.customerName}<br>
              <strong>MESA:</strong> ${invoice.tableNumber}<br>
              <strong>PAGO:</strong> ${invoice.paymentMethod}<br>
            </div>
            <div style="border-bottom: 1px dashed #000; margin-bottom: 5px; font-weight: bold; font-size: 11px;">PRODUCTOS</div>
            <table class="items">
              ${invoice.items.map((i: any) => `
                <tr>
                  <td>${i.quantity}x ${i.name}</td>
                  <td align="right">$${(i.price * i.quantity).toLocaleString()}</td>
                </tr>
              `).join('')}
            </table>
            <div class="total">
              TOTAL: $${invoice.total.toLocaleString()}
            </div>
            <div class="footer">
              AURORA OS - PROTOCOLO FISCAL<br>
              Gracias por su visita
            </div>
          </body>
        </html>
      `);
      windowPrint.document.close();
      windowPrint.focus();
      setTimeout(() => {
        windowPrint.print();
        windowPrint.close();
      }, 500);
    }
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
        total: cart.reduce((acc, i) => acc + (i.price * i.quantity), 0) * 1.15,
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
    if (!db || cart.length === 0 || !effectiveBusinessId) return
    setIsFinishing(true)
    try {
      const invoiceData = {
        orderId: selectedOrderForBilling?.id || "DIRECT_SALE",
        tableNumber: selectedOrderForBilling?.tableNumber || "VENTA_MOSTRADOR",
        customerName: "Consumidor Final",
        items: cart,
        total: cart.reduce((acc, i) => acc + (i.price * i.quantity), 0) * 1.15,
        paymentMethod: paymentMethod,
        timestamp: new Date().toISOString(),
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        cashierEmail: user?.email
      }

      const docRef = await addDoc(collection(db, "invoices"), invoiceData)
      
      handlePrintInvoice({ id: docRef.id, ...invoiceData });

      if (selectedOrderForBilling?.id) {
        await updateDoc(doc(db, "orders", selectedOrderForBilling.id), { status: "Closed" })
      }

      toast({ title: "Venta Finalizada", description: "Factura registrada y stock auditado." })
      setCart([])
      setSelectedOrderForBilling(null)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  const loadOrder = (order: any) => {
    setSelectedOrderForBilling(order)
    setCart(order.items.map((i: any) => ({ ...i, price: Number(i.price) })))
    setIsTablesDialogOpen(false)
    toast({ title: "Mesa Cargada", description: `Mesa ${order.tableNumber} lista para cobro.` })
  }

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  const total = subtotal * 1.15

  const MenuGrid = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Buscar platos o bebidas..." 
            className="pl-12 h-12 md:h-14 rounded-[1.2rem] md:rounded-[1.5rem] bg-slate-50 border-none shadow-none text-sm font-bold"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5 bg-slate-50 p-1.5 rounded-[1.2rem] border border-slate-100 overflow-x-auto no-scrollbar scroll-smooth">
          {categories.map(cat => (
            <Button 
              key={cat} 
              variant={activeCategory === cat ? "default" : "ghost"} 
              size="sm" 
              className="text-[9px] font-black uppercase tracking-widest h-10 px-6 rounded-[1rem] whitespace-nowrap transition-all" 
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1 h-[calc(100vh-480px)] md:h-[calc(100vh-450px)]">
        {menuLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="font-black text-primary uppercase text-[10px] tracking-widest">Sincronizando Carta...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-24">
            {filteredMenu.map(item => (
              <Card 
                key={item.id} 
                className={cn(
                  "cursor-pointer group overflow-hidden border-slate-100 rounded-[1.5rem] md:rounded-[2rem] shadow-lg hover:shadow-2xl transition-all duration-500",
                  !item.available && "opacity-50 grayscale"
                )} 
                onClick={() => addToCart(item)}
              >
                <div className="aspect-[4/3] relative overflow-hidden">
                  <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/400/300`} alt={item.name} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                    <Badge className="bg-white text-primary font-black px-4 py-1.5 shadow-xl border-none rounded-full text-xs">{formatCurrencyDetailed(item.price)}</Badge>
                    {role === 'SUPPORT' && (
                      <Badge variant="outline" className="bg-slate-900/80 text-white border-none font-black text-[7px] uppercase px-2 py-0.5">
                        {item.assignedVenue || 'Sede Central'}
                      </Badge>
                    )}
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
    </div>
  )

  return (
    <div className="flex flex-col lg:flex-row h-svh lg:h-[calc(100vh-64px)] bg-white font-body overflow-hidden">
      <div className="flex-1 p-4 md:p-8 flex flex-col gap-6 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full flex flex-col">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
            <div className="shrink-0">
              <h1 className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-3">
                <ClipboardList className="h-6 w-6 md:h-7 md:w-7 text-primary" />
                {activeTab === 'menu' ? 'Comandas V3.0' : 'Caja V3.0'}
              </h1>
              <p className="text-[9px] md:text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic line-clamp-1">{effectiveVenueName} • Sede Sincronizada</p>
            </div>
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-12 md:h-14 w-full md:w-80 border border-slate-100 shrink-0">
              {isWaiter && (
                <TabsTrigger value="menu" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm flex-1">
                  Mesero
                </TabsTrigger>
              )}
              {isCashier && (
                <TabsTrigger value="billing" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm flex-1">
                  Cajero
                </TabsTrigger>
              )}
            </TabsList>
          </div>

          <TabsContent value="menu" className="flex-1 flex flex-col gap-6 m-0 animate-in fade-in duration-500 overflow-hidden">
            <div className="flex items-center gap-4 py-4 px-6 bg-slate-50 rounded-[1.2rem] md:rounded-[1.5rem] border border-slate-100 shadow-sm overflow-x-auto no-scrollbar shrink-0">
              <div className="flex items-center gap-2 shrink-0">
                <LayoutGrid className="h-4 w-4 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Mesa</span>
              </div>
              <div className="flex gap-2">
                {["1", "2", "3", "4", "5", "Bar"].map(table => (
                  <Button key={table} variant={selectedTable === table ? "default" : "outline"} size="sm" className="w-12 h-10 text-[10px] font-black shadow-none rounded-xl transition-all" onClick={() => setSelectedTable(table)}>
                    {table}
                  </Button>
                ))}
              </div>
            </div>
            <MenuGrid />
          </TabsContent>

          <TabsContent value="billing" className="flex-1 flex flex-col gap-6 m-0 animate-in slide-in-from-right duration-500 overflow-hidden">
            <div className="flex flex-col md:flex-row items-center gap-4 shrink-0">
              <Dialog open={isTablesDialogOpen} onOpenChange={setIsTablesDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full md:w-auto bg-slate-900 text-white h-12 md:h-14 px-8 rounded-xl md:rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95">
                    <ArrowRightLeft className="mr-3 h-4 w-4 text-primary" />
                    Cargar Mesa Abierta ({openOrders?.length || 0})
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl rounded-[2.5rem] bg-white p-6 md:p-10">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-black uppercase tracking-tighter">Mesas Pendientes de Cobro</DialogTitle>
                  </DialogHeader>
                  <ScrollArea className="h-[400px] mt-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6">
                      {openOrders?.map(order => (
                        <Card key={order.id} className="rounded-2xl border-slate-100 hover:border-primary/30 transition-all cursor-pointer group shadow-sm hover:shadow-md" onClick={() => loadOrder(order)}>
                          <CardContent className="p-6 flex justify-between items-center">
                            <div>
                              <p className="text-xl font-black uppercase">Mesa #{order.tableNumber}</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase">
                                {order.waiterName || 'Staff'} • {order.items.length} Platos
                              </p>
                              {role === 'SUPPORT' && <Badge variant="outline" className="text-[7px] mt-1 uppercase border-slate-200">{order.assignedVenue}</Badge>}
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-black text-primary">{formatCurrencyDetailed(order.total)}</p>
                              <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Lista para cobrar</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {openOrders?.length === 0 && <p className="col-span-full text-center py-20 text-slate-300 font-bold uppercase text-xs italic">No hay mesas abiertas.</p>}
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
              {selectedOrderForBilling && (
                <Badge className="h-12 md:h-14 px-6 bg-primary/10 text-primary border-primary/20 rounded-xl md:rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-between w-full md:w-auto">
                  Mesa #{selectedOrderForBilling.tableNumber} en Proceso
                  <button onClick={() => { setSelectedOrderForBilling(null); setCart([]); }} className="ml-3 hover:text-slate-900 transition-colors"><X className="h-4 w-4" /></button>
                </Badge>
              )}
            </div>
            <MenuGrid />
          </TabsContent>
        </Tabs>
      </div>

      <Card className="w-full lg:w-[400px] xl:w-[480px] rounded-none border-y-0 border-x-0 lg:border-l-slate-100 flex flex-col shadow-2xl bg-white h-auto max-h-[50vh] lg:max-h-full lg:h-full z-10">
        <CardHeader className="border-b bg-slate-50/50 py-4 md:py-6 px-6 md:px-10 shrink-0">
          <CardTitle className="flex items-center gap-3 text-lg md:text-2xl font-black text-slate-900 uppercase tracking-tighter">
            {activeTab === 'menu' ? <ShoppingCart className="h-5 w-5 md:h-6 md:w-6 text-primary" /> : <Receipt className="h-5 w-5 md:h-6 md:w-6 text-primary" />}
            {activeTab === 'menu' ? 'Pedido Mesa' : 'Factura Final'}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1">
            <div className="p-0 pb-10">
              <div className="p-4 md:p-8 bg-slate-900 mx-4 mt-6 rounded-[1.2rem] md:rounded-[1.8rem] text-white space-y-4 shadow-xl">
                 <div className="flex items-center gap-3"><BrainCircuit className="h-4 w-4 md:h-5 md:w-5 text-primary" /><span className="text-[9px] font-black uppercase tracking-widest text-primary">IA Cero Monitor</span></div>
                 <div className="text-[9px] md:text-[10px] font-bold italic text-slate-300">
                   {activeTab === 'menu' ? '"Auditando comanda para cocina..."' : '"Auditando métodos de pago y stock..."'}
                 </div>
              </div>
              {cart.length === 0 ? (
                <div className="py-12 md:py-20 text-center px-10">
                  <UtensilsCrossed className="h-10 w-10 md:h-12 md:w-12 mx-auto mb-4 text-slate-100" />
                  <p className="text-[10px] font-black uppercase text-slate-300 tracking-widest leading-relaxed">Selecciona platos para iniciar la transacción.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="p-4 md:p-8 hover:bg-slate-50 transition-colors border-b border-slate-50">
                    <div className="flex justify-between items-start mb-4">
                      <p className="font-black text-xs md:text-sm text-slate-900 uppercase tracking-tight pr-4">{item.name}</p>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-200 hover:text-destructive transition-colors" onClick={() => setCart(prev => prev.filter(i => i.id !== item.id))}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center bg-white rounded-xl md:rounded-2xl border border-slate-100 p-1 shadow-sm">
                        <Button variant="ghost" size="icon" className="h-7 w-7 md:h-8 md:w-8" onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i))}><Minus className="h-3 w-3" /></Button>
                        <span className="w-8 md:w-10 text-center text-xs font-black text-primary">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-7 w-7 md:h-8 md:w-8" onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))}><Plus className="h-3 w-3" /></Button>
                      </div>
                      <p className="font-black text-slate-900 text-lg md:text-xl tracking-tighter">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))
              )}
              {activeTab === 'billing' && cart.length > 0 && (
                <div className="p-6 md:p-8 space-y-6 bg-slate-50/50">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-2">Método de Pago</p>
                  <div className="grid grid-cols-3 gap-2 md:gap-3">
                    {[
                      { id: 'Efectivo', icon: Banknote },
                      { id: 'Datafono', icon: CreditCard },
                      { id: 'Nequi', icon: Smartphone }
                    ].map(m => (
                      <Button 
                        key={m.id}
                        variant={paymentMethod === m.id ? "default" : "outline"}
                        className="flex flex-col h-20 md:h-24 rounded-xl md:rounded-2xl gap-2 font-black text-[8px] md:text-[9px] uppercase tracking-tighter p-2 transition-all"
                        onClick={() => setPaymentMethod(m.id as any)}
                      >
                        <m.icon className="h-5 w-5 md:h-6 md:w-6" />
                        {m.id}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 md:p-10 bg-slate-50/50 flex flex-col gap-6 shrink-0">
          <div className="w-full space-y-3">
            <div className="flex justify-between text-2xl md:text-5xl font-black text-primary pt-4 md:pt-6 border-t-4 border-primary/10 tracking-tighter transition-all">
              <span className="text-[10px] md:text-xl mt-1 uppercase">Total</span>
              <span>{formatCurrencyDetailed(total)}</span>
            </div>
          </div>
          {activeTab === 'menu' ? (
            <Button 
              className="w-full h-14 md:h-20 bg-primary hover:bg-primary/90 rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-sm tracking-[0.2em] shadow-2xl transition-all active:scale-95" 
              disabled={cart.length === 0 || !selectedTable || isFinishing} 
              onClick={handleSendToKitchen}
            >
              {isFinishing ? <Loader2 className="animate-spin h-5 w-5 md:h-6 md:w-6" /> : <><ChefHat className="mr-3 h-5 w-5 md:h-6 md:w-6" /> Enviar a Cocina</>}
            </Button>
          ) : (
            <Button 
              className="w-full h-14 md:h-20 bg-emerald-500 hover:bg-emerald-600 rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-sm tracking-[0.2em] shadow-2xl transition-all active:scale-95" 
              disabled={cart.length === 0 || isFinishing} 
              onClick={handleFinalizeInvoice}
            >
              {isFinishing ? <Loader2 className="animate-spin h-5 w-5 md:h-6 md:w-6" /> : <><CheckCircle2 className="mr-3 h-5 w-5 md:h-6 md:w-6" /> Facturar y Cerrar</>}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}
