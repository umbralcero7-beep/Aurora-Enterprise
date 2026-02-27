"use client"

import { useState } from "react"
import { 
  Search, 
  Loader2,
  ArrowRightLeft,
  Receipt,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle2,
  ShoppingCart,
  X,
  User,
  LayoutGrid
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
  const [showCheckoutMobile, setShowCheckoutMobile] = useState(false)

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
    if (window.innerWidth < 1024) {
      setShowCheckoutMobile(true)
    }
  }

  const handleFinalizeInvoice = async () => {
    if (!db || cart.length === 0 || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Error", description: "Selecciona una mesa para cobrar." })
      return
    }
    setIsFinishing(true)
    try {
      const totalAmount = selectedOrder.total
      
      await addDoc(collection(db, "invoices"), {
        orderId: selectedOrder.id,
        tableNumber: selectedOrder.tableNumber,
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
      
      await updateDoc(doc(db, "orders", selectedOrder.id), { status: "Closed" })

      toast({ title: "¡Venta Exitosa!", description: `Mesa ${selectedOrder.tableNumber} procesada.` })
      setCart([])
      setSelectedOrder(null)
      setShowCheckoutMobile(false)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 h-[calc(100vh-64px)] lg:h-screen bg-white font-body overflow-hidden">
      
      {/* SECCION DE MESAS ACTIVAS */}
      <div className={cn(
        "lg:col-span-8 flex flex-col h-full transition-all duration-500 overflow-hidden",
        showCheckoutMobile ? "hidden lg:flex" : "flex"
      )}>
        <div className="p-4 md:p-8 space-y-6">
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 uppercase flex items-center gap-3">
              <ArrowRightLeft className="h-6 w-6 text-primary" />
              Caja / Cobros
            </h1>
            <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">{effectiveVenueName}</p>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
            <Input 
              placeholder="Buscar mesa o mesero..." 
              className="pl-12 h-14 rounded-2xl bg-slate-50 border-none font-bold text-base"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <ScrollArea className="flex-1 px-4 md:px-8">
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 pb-24">
              {filteredOrders.length === 0 ? (
                <div className="col-span-full py-32 text-center opacity-20 border-4 border-dashed rounded-[2.5rem]">
                  <LayoutGrid className="h-16 w-16 mx-auto mb-4" />
                  <p className="font-black uppercase text-xs tracking-widest">Sin mesas activas</p>
                </div>
              ) : (
                filteredOrders.map(order => (
                  <Card 
                    key={order.id} 
                    className={cn(
                      "rounded-[2rem] border-slate-100 hover:shadow-2xl transition-all cursor-pointer overflow-hidden active:scale-95",
                      selectedOrder?.id === order.id ? "ring-4 ring-primary/20 border-primary/20" : "shadow-lg"
                    )}
                    onClick={() => selectOrder(order)}
                  >
                    <CardHeader className="bg-slate-50/50 p-6 border-b">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-xl font-black uppercase tracking-tighter">Mesa {order.tableNumber}</CardTitle>
                        <Badge className={cn("rounded-full font-black text-[8px] uppercase px-3 py-1", 
                          order.status === 'Ready' ? "bg-emerald-500 text-white" : "bg-primary text-white"
                        )}>
                          {order.status === 'Ready' ? 'LISTA' : 'EN CURSO'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <User className="h-3 w-3 text-slate-300" />
                        <span className="text-[9px] font-black text-slate-400 uppercase">{order.waiterName}</span>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-end">
                        <span className="text-[9px] font-black uppercase text-slate-400">Total</span>
                        <p className="text-2xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(order.total)}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* SECCION DE CHECKOUT (DERECHA / FULL MOBILE) */}
      <Card className={cn(
        "lg:col-span-4 rounded-none border-none lg:border-l flex flex-col shadow-2xl bg-white transition-all duration-500 z-30",
        showCheckoutMobile ? "fixed inset-0 h-full w-full" : "hidden lg:flex"
      )}>
        <CardHeader className="bg-slate-900 text-white p-6 shrink-0">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Receipt className="h-6 w-6 text-primary" />
              <CardTitle className="text-xl font-black uppercase tracking-tighter">Cerrar Mesa {selectedOrder?.tableNumber || '?'}</CardTitle>
            </div>
            <Button variant="ghost" className="lg:hidden text-white" onClick={() => setShowCheckoutMobile(false)}>
              <X className="h-6 w-6" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col bg-slate-50/30">
          <ScrollArea className="flex-1">
            {!selectedOrder ? (
              <div className="py-24 text-center px-10 opacity-20">
                <ShoppingCart className="h-16 w-16 mx-auto mb-4" />
                <p className="font-black uppercase text-xs tracking-widest">Selecciona una mesa</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {cart.map(item => (
                  <div key={item.id} className="p-6 bg-white flex justify-between items-center">
                    <div>
                      <p className="font-black text-xs text-slate-900 uppercase">{item.name}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Cantidad: {item.quantity}</p>
                    </div>
                    <p className="font-black text-slate-900 text-base">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                  </div>
                ))}
                
                <div className="p-8 space-y-6">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Método de Pago</p>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'Efectivo', icon: Banknote },
                      { id: 'Datafono', icon: CreditCard },
                      { id: 'Nequi', icon: Smartphone }
                    ].map(m => (
                      <button 
                        key={m.id} 
                        className={cn(
                          "flex flex-col items-center justify-center h-24 rounded-3xl gap-3 border-2 transition-all active:scale-90",
                          paymentMethod === m.id ? "bg-primary text-white border-primary shadow-xl" : "bg-white text-slate-400 border-slate-100 hover:bg-slate-50"
                        )}
                        onClick={() => setPaymentMethod(m.id as any)}
                      >
                        <m.icon className="h-6 w-6" />
                        <span className="font-black text-[9px] uppercase tracking-tighter">{m.id}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-6 md:p-10 bg-white border-t flex flex-col gap-6 shrink-0">
          <div className="w-full flex justify-between items-end border-b pb-6">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Subtotal + Impuestos</span>
            <span className="text-4xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(selectedOrder ? selectedOrder.total : 0)}</span>
          </div>
          <Button 
            className="w-full h-20 bg-emerald-500 hover:bg-emerald-600 text-white rounded-[1.8rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-emerald-500/20 transition-all active:scale-95 flex gap-4"
            disabled={!selectedOrder || isFinishing}
            onClick={handleFinalizeInvoice}
          >
            {isFinishing ? <Loader2 className="animate-spin h-8 w-8" /> : <><CheckCircle2 className="h-8 w-8" /> Confirmar Pago</>}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
