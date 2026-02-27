"use client"

import { useState } from "react"
import { 
  Search, 
  Trash2, 
  Loader2,
  ArrowRightLeft,
  Receipt,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle2,
  ShoppingCart,
  X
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
  
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Datafono' | 'Nequi'>('Efectivo')
  const [isFinishing, setIsFinishing] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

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

  const filteredOrders = (orders || []).filter(o => 
    o.tableNumber?.toString().includes(searchTerm) ||
    o.waiterName?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const selectOrder = (order: any) => {
    setSelectedOrder(order)
    setCart(order.items)
  }

  const handleFinalizeInvoice = async () => {
    if (!db || cart.length === 0 || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Error", description: "Selecciona una mesa para cobrar." })
      return
    }
    setIsFinishing(true)
    try {
      const totalAmount = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0) * 1.15
      
      await addDoc(collection(db, "invoices"), {
        orderId: selectedOrder?.id || "DIRECT_SALE",
        tableNumber: selectedOrder?.tableNumber || "VENTA",
        customerName: "Consumidor Final",
        items: cart,
        total: totalAmount,
        paymentMethod: paymentMethod,
        timestamp: new Date().toISOString(),
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        cashierEmail: user?.email
      })
      
      if (selectedOrder?.id) {
        await updateDoc(doc(db, "orders", selectedOrder.id), { status: "Closed" })
      }

      toast({ title: "Venta Finalizada", description: `Cobro de Mesa ${selectedOrder?.tableNumber} exitoso.` })
      setCart([])
      setSelectedOrder(null)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 h-screen lg:h-[calc(100vh-64px)] bg-white font-body overflow-hidden">
      {/* Orders List */}
      <div className="lg:col-span-8 p-4 md:p-8 flex flex-col gap-6 overflow-hidden">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-3">
            <ArrowRightLeft className="h-6 w-6 text-primary" />
            Control de Cobros (Caja)
          </h1>
          <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">{effectiveVenueName}</p>
        </div>

        <div className="relative shrink-0">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Buscar mesa para cobrar..." 
            className="pl-12 h-12 md:h-14 rounded-2xl bg-slate-50 border-none shadow-none text-sm font-bold"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <ScrollArea className="flex-1 no-scrollbar">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 pb-10">
              {filteredOrders.length === 0 ? (
                <div className="col-span-full py-20 text-center opacity-30 font-black uppercase text-xs border-4 border-dashed rounded-[2rem]">Sin mesas para cobrar</div>
              ) : (
                filteredOrders.map(order => (
                  <Card 
                    key={order.id} 
                    className={cn(
                      "rounded-[2rem] border-slate-100 hover:shadow-2xl transition-all cursor-pointer overflow-hidden",
                      selectedOrder?.id === order.id ? "ring-4 ring-primary/20 border-primary/20" : "shadow-lg"
                    )}
                    onClick={() => selectOrder(order)}
                  >
                    <CardHeader className="bg-slate-50/50 p-6 border-b border-slate-100">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-xl font-black uppercase tracking-tighter">Mesa #{order.tableNumber}</CardTitle>
                        <Badge className={cn("rounded-full font-black text-[8px] uppercase", order.status === 'Ready' ? "bg-emerald-500" : "bg-primary")}>
                          {order.status === 'Ready' ? 'LISTA' : 'EN CURSO'}
                        </Badge>
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">Mesero: {order.waiterName}</p>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-end">
                        <span className="text-[9px] font-black uppercase text-slate-400">Total a pagar</span>
                        <p className="text-xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(order.total)}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Checkout Sidebar */}
      <Card className="lg:col-span-4 rounded-none border-y-0 border-x-0 lg:border-l-slate-100 flex flex-col shadow-2xl bg-white h-auto max-h-[50vh] lg:max-h-full lg:h-full z-10 shrink-0">
        <CardHeader className="border-b bg-slate-50/50 py-4 px-6 md:px-10 shrink-0">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-3 text-lg md:text-2xl font-black text-slate-900 uppercase">
              <Receipt className="h-5 w-5 text-primary" />
              Checkout
            </CardTitle>
            {selectedOrder && (
              <Badge className="bg-primary text-white font-black px-4 py-1.5 rounded-full uppercase text-[10px]">Mesa {selectedOrder.tableNumber}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col min-h-0">
          <ScrollArea className="flex-1">
            {!selectedOrder ? (
              <div className="py-12 md:py-24 text-center px-10">
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-slate-100" />
                <p className="text-[10px] font-black uppercase text-slate-300">Selecciona una mesa para cobrar</p>
              </div>
            ) : (
              <div className="p-0">
                <div className="divide-y divide-slate-50">
                  {cart.map(item => (
                    <div key={item.id} className="p-4 md:p-6 flex justify-between items-center">
                      <div>
                        <p className="font-black text-xs text-slate-900 uppercase">{item.name}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">Cant: {item.quantity}</p>
                      </div>
                      <p className="font-black text-slate-900 text-sm">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                
                <div className="p-6 md:p-10 space-y-6 bg-slate-50/50 border-t">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Método de Pago</p>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'Efectivo', icon: Banknote },
                      { id: 'Datafono', icon: CreditCard },
                      { id: 'Nequi', icon: Smartphone }
                    ].map(m => (
                      <button 
                        key={m.id} 
                        className={cn(
                          "flex flex-col items-center justify-center h-20 rounded-2xl gap-2 border transition-all",
                          paymentMethod === m.id ? "bg-primary text-white border-primary shadow-lg" : "bg-white text-slate-400 border-slate-100 hover:bg-slate-50"
                        )}
                        onClick={() => setPaymentMethod(m.id as any)}
                      >
                        <m.icon className="h-5 w-5" />
                        <span className="font-black text-[8px] uppercase">{m.id}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 md:p-10 bg-slate-50/50 flex flex-col gap-6 shrink-0">
          <div className="w-full flex justify-between text-2xl md:text-4xl font-black text-primary pt-4 border-t-4 border-primary/10 tracking-tighter">
            <span className="text-[10px] mt-1 uppercase opacity-50">Total</span>
            <span>{formatCurrencyDetailed(selectedOrder ? selectedOrder.total : 0)}</span>
          </div>
          <Button 
            className="w-full h-14 md:h-20 bg-emerald-500 hover:bg-emerald-600 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl transition-all active:scale-95" 
            disabled={!selectedOrder || isFinishing} 
            onClick={handleFinalizeInvoice}
          >
            {isFinishing ? <Loader2 className="animate-spin h-6 w-6" /> : <><CheckCircle2 className="mr-3 h-6 w-6" /> Procesar Cobro</>}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
