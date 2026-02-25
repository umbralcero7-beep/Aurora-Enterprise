"use client"

import { useState } from "react"
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  CreditCard, 
  Plus, 
  Minus, 
  UtensilsCrossed,
  LayoutGrid,
  ChefHat,
  Loader2,
  BrainCircuit,
  Zap,
  ArrowUpRight,
  UserCheck,
  User,
  Smartphone,
  Banknote,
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
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { collection, query, where, orderBy, addDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

export default function POSPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [isBillingOpen, setIsBillingOpen] = useState(false)
  const [isFinishing, setIsFinishing] = useState(false)
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState("Todos")
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null)

  const categories = ["Todos", "Entradas", "Platos Fuertes", "Bebidas", "Postres"]

  const menuQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "menu"), where("available", "==", true))
  }, [db])

  const customersQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "customers"), orderBy("name"))
  }, [db])

  const { data: menuItems, loading } = useCollection(menuQuery)
  const { data: customers } = useCollection(customersQuery)

  const filteredMenu = menuItems?.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = activeCategory === "Todos" || item.category === activeCategory
    return matchesSearch && matchesCategory
  }) || []

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), quantity: 1 }]
    })
    toast({ title: "Plato Añadido", description: `${item.name} se agregó a la comanda.` })
  }

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
  }

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id))
  }

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  const tax = subtotal * 0.15 
  const total = subtotal + tax

  const handleFinishSale = async () => {
    if (!db || !paymentMethod || cart.length === 0) return
    setIsFinishing(true)
    try {
      // Create Invoice
      await addDoc(collection(db, "invoices"), {
        customerName: selectedCustomer?.name || "Consumidor Final",
        customerTaxId: selectedCustomer?.id || "S/N",
        items: cart,
        total: total,
        paymentMethod: paymentMethod,
        timestamp: new Date().toISOString(),
        venueId: "central",
        registeredBy: user?.email || 'System'
      })

      toast({
        title: "Venta Finalizada",
        description: `Cobro por ${paymentMethod} registrado correctamente.`,
      })
      
      setCart([])
      setPaymentMethod(null)
      setSelectedTable(null)
      setSelectedCustomer(null)
      setIsBillingOpen(false)
    } catch (error) {
      console.error(error)
      toast({ variant: "destructive", title: "Error en Cobro", description: "No se pudo registrar la transacción." })
    } finally {
      setIsFinishing(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-white font-body">
      <div className="flex-1 p-8 flex flex-col gap-8 overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Consultar carta..." 
              className="pl-12 h-14 rounded-[1.5rem] bg-slate-50 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-1.5 bg-slate-50 p-1.5 rounded-[1.5rem] border border-slate-100">
            {categories.map(cat => (
              <Button key={cat} variant={activeCategory === cat ? "default" : "ghost"} size="sm" className="text-[10px] font-black uppercase tracking-widest h-10 px-6 rounded-[1rem]" onClick={() => setActiveCategory(cat)}>
                {cat}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between py-4 px-8 bg-slate-50 rounded-[1.5rem] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-6">
            <LayoutGrid className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Control de Mesas</span>
            <div className="flex gap-2">
              {["1", "2", "3", "4", "5", "Bar"].map(table => (
                <Button key={table} variant={selectedTable === table ? "default" : "outline"} size="sm" className="w-14 h-11 text-xs font-black shadow-none rounded-xl" onClick={() => setSelectedTable(table)}>
                  {table}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="rounded-xl h-11 border-slate-200 font-black text-[10px] uppercase tracking-widest px-6 bg-white">
                  <User className="mr-2 h-4 w-4 text-primary" />
                  {selectedCustomer ? selectedCustomer.name : "Asignar Cliente"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 rounded-2xl shadow-2xl p-2 bg-white">
                <div className="p-3 border-b border-slate-50 mb-2">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Base de Datos CRM</p>
                </div>
                {customers?.map(c => (
                  <DropdownMenuItem key={c.id} onClick={() => setSelectedCustomer(c)} className="rounded-xl py-3 font-bold text-xs uppercase px-4 cursor-pointer">
                    {c.name} {c.tier === 'VIP' && <Badge className="ml-2 bg-secondary text-[8px] px-2">VIP</Badge>}
                  </DropdownMenuItem>
                ))}
                {(!customers || customers.length === 0) && <p className="p-4 text-[10px] text-slate-400 italic">No hay clientes registrados.</p>}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <ScrollArea className="flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="font-black text-primary uppercase text-[10px] tracking-widest">Analizando carta...</p>
            </div>
          ) : filteredMenu.length === 0 ? (
             <div className="py-40 text-center space-y-6 opacity-30">
                <UtensilsCrossed className="h-20 w-20 mx-auto text-slate-300" />
                <p className="text-[10px] font-black uppercase tracking-widest">Sube tu carta en Configuración para activar el POS</p>
             </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pb-20">
              {filteredMenu.map(item => (
                <Card key={item.id} className="cursor-pointer group overflow-hidden border-slate-100 rounded-[2rem] shadow-lg hover:shadow-2xl transition-all duration-500" onClick={() => addToCart(item)}>
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/400/300`} alt={item.name} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute top-3 right-3"><Badge className="bg-white text-primary font-black px-4 py-1.5 shadow-xl border-none rounded-full text-xs">{formatCurrencyDetailed(item.price)}</Badge></div>
                  </div>
                  <CardContent className="p-6 bg-white">
                    <p className="font-black text-sm text-slate-900 uppercase tracking-tight line-clamp-1">{item.name}</p>
                    <p className="text-[9px] uppercase tracking-widest text-slate-400 font-black mt-2">{item.category}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      <Card className="w-[480px] rounded-none border-y-0 border-r-0 flex flex-col shadow-2xl border-l-slate-100 bg-white">
        <CardHeader className="border-b bg-slate-50/50 py-8 px-10">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-3 text-2xl font-black text-slate-900 uppercase tracking-tighter">
              <ShoppingCart className="h-7 w-7 text-primary" /> Comanda
            </CardTitle>
            <div className="flex flex-col items-end gap-2">
              {selectedTable && <Badge className="bg-primary text-white font-black text-[10px] px-5 py-2 rounded-full shadow-lg">MESA {selectedTable}</Badge>}
              {selectedCustomer && <Badge variant="outline" className="border-secondary text-secondary font-black text-[8px] px-3 rounded-full">{selectedCustomer.tier}</Badge>}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full">
            <div className="p-8 bg-slate-900 mx-8 mt-8 rounded-[1.8rem] text-white space-y-4 relative overflow-hidden">
               <div className="flex items-center gap-3 relative z-10"><BrainCircuit className="h-5 w-5 text-primary" /><span className="text-[9px] font-black uppercase tracking-widest text-primary">Cero CRM Inteligente</span></div>
               <p className="text-[11px] font-bold italic text-slate-300 relative z-10">
                 {selectedCustomer 
                   ? `"El huésped ${selectedCustomer.name} suele pedir vino tinto. Sugiere un Malbec Reserva para elevar el ROI."` 
                   : `"Asigna un cliente para que Cero personalice la oferta táctica y detecte patrones de lealtad."`}
               </p>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 opacity-30 text-slate-200">
                <UtensilsCrossed className="h-20 w-20 mb-6" />
                <p className="font-black text-[10px] uppercase tracking-widest">Esperando Selección...</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50 pt-8">
                {cart.map(item => (
                  <div key={item.id} className="p-8 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <p className="font-black text-sm text-slate-900 uppercase tracking-tight">{item.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold italic">{formatCurrencyDetailed(item.price)} unit.</p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-200 hover:text-destructive" onClick={() => removeFromCart(item.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center bg-white rounded-2xl border border-slate-100 p-1 shadow-sm">
                        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => updateQuantity(item.id, -1)}><Minus className="h-4 w-4" /></Button>
                        <span className="w-12 text-center text-sm font-black text-primary">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => updateQuantity(item.id, 1)}><Plus className="h-4 w-4" /></Button>
                      </div>
                      <p className="font-black text-slate-900 text-xl tracking-tighter">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-10 bg-slate-50/50 flex flex-col gap-8">
          <div className="w-full space-y-4">
            <div className="flex justify-between text-[10px] text-slate-400 font-black tracking-widest uppercase"><span>Subtotal</span><span>{formatCurrencyDetailed(subtotal)}</span></div>
            <div className="flex justify-between text-5xl font-black text-primary pt-8 border-t-4 border-primary/10 tracking-tighter"><span className="text-xl mt-2">TOTAL</span><span>{formatCurrencyDetailed(total)}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button variant="outline" className="h-16 border-slate-200 rounded-2xl font-black uppercase text-[10px] tracking-widest" disabled={cart.length === 0}><ChefHat className="mr-3 h-5 w-5" /> Mandar a Cocina</Button>
            <Button className="h-16 bg-secondary hover:bg-secondary/90 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-secondary/20" disabled={cart.length === 0} onClick={() => setIsBillingOpen(true)}><CreditCard className="mr-3 h-5 w-5" /> Finalizar & Cobrar</Button>
          </div>
        </CardFooter>
      </Card>

      {/* Checkout Dialog */}
      <Dialog open={isBillingOpen} onOpenChange={setIsBillingOpen}>
        <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-slate-900">Finalizar Transacción</DialogTitle>
            <DialogDescription className="text-xs font-bold text-slate-400 italic">Selecciona el método de pago para auditar el ingreso.</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-10">
            <div className="text-center py-8 bg-slate-50 rounded-[2rem] border border-slate-100">
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mb-2">Total a Cobrar</p>
              <p className="text-5xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(total)}</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { id: "Efectivo", icon: Banknote, label: "Efectivo", color: "text-emerald-500" },
                { id: "Datafono", icon: CreditCard, label: "Datáfono", color: "text-blue-500" },
                { id: "Nequi", icon: Smartphone, label: "Nequi", color: "text-purple-500" }
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-4 p-6 rounded-3xl border-2 transition-all duration-300",
                    paymentMethod === method.id 
                      ? "border-primary bg-primary/5 shadow-xl scale-105" 
                      : "border-slate-100 bg-white hover:border-slate-200"
                  )}
                >
                  <method.icon className={cn("h-8 w-8", paymentMethod === method.id ? "text-primary" : "text-slate-300")} />
                  <span className={cn("text-[9px] font-black uppercase tracking-widest", paymentMethod === method.id ? "text-primary" : "text-slate-400")}>
                    {method.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <DialogFooter className="mt-10 gap-4">
            <Button variant="ghost" onClick={() => setIsBillingOpen(false)} className="flex-1 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest">Cancelar</Button>
            <Button 
              className="flex-[2] h-14 bg-primary hover:bg-primary/90 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20"
              disabled={!paymentMethod || isFinishing}
              onClick={handleFinishSale}
            >
              {isFinishing ? <Loader2 className="h-5 w-5 animate-spin" /> : <><CheckCircle2 className="mr-3 h-5 w-5" /> Confirmar Pago</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
