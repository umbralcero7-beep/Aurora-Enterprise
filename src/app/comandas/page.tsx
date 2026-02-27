"use client"

import { useState } from "react"
import { 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  ChefHat,
  Loader2,
  UtensilsCrossed,
  ShoppingCart,
  LayoutGrid,
  ChevronRight,
  ChevronLeft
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
import { collection, query, where, addDoc, doc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { cn, formatCurrencyDetailed } from "@/lib/utils"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

export default function ComandasPage() {
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeCategory, setActiveCategory] = useState("Todos")
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [isFinishing, setIsFinishing] = useState(false)
  const [showCartMobile, setShowCartMobile] = useState(false)

  const categories = ["Todos", "Entradas", "Platos Fuertes", "Bebidas", "Postres"]

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);
  const effectiveBusinessId = profile?.businessId || (user?.email?.toLowerCase() === 'umbralcero7@gmail.com' ? 'matu' : null);
  const effectiveVenueName = profile?.assignedVenue || 'Sede Central';

  const menuQuery = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(collection(db, "menu"), where("businessId", "==", effectiveBusinessId))
  }, [db, effectiveBusinessId])

  const { data: menuItems, isLoading: menuLoading } = useCollection(menuQuery)

  const filteredMenu = (menuItems || [])
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""))
    .filter(item => {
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
    // Efecto visual de feedback
    toast({ title: "Agregado", description: `${item.name} al pedido.`, duration: 1000 })
  }

  const handleSendToKitchen = async () => {
    if (!db || cart.length === 0 || !selectedTable || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Atención", description: "Selecciona mesa y platos." })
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
        waiterName: user?.displayName || user?.email?.split('@')[0] || 'Mesero'
      })
      toast({ title: "¡Éxito!", description: `Comanda Mesa ${selectedTable} enviada.` })
      setCart([])
      setSelectedTable(null)
      setShowCartMobile(false)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  const total = subtotal * 1.15

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 h-[calc(100vh-64px)] lg:h-screen bg-white font-body overflow-hidden">
      
      {/* AREA DE MENU (IZQUIERDA) */}
      <div className={cn(
        "lg:col-span-8 flex flex-col h-full transition-all duration-500 overflow-hidden",
        showCartMobile ? "hidden lg:flex" : "flex"
      )}>
        {/* Header Comandas */}
        <div className="p-4 md:p-6 border-b flex justify-between items-center bg-white sticky top-0 z-20">
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 uppercase flex items-center gap-2">
              <UtensilsCrossed className="h-6 w-6 text-primary" />
              Comandas
            </h1>
            <Badge variant="outline" className="text-[8px] font-black uppercase mt-1 border-primary/20 text-primary">{effectiveVenueName}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              className="lg:hidden h-12 rounded-xl font-black text-[10px] uppercase px-4 border-primary text-primary"
              onClick={() => setShowCartMobile(true)}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Ver Pedido ({cart.length})
            </Button>
          </div>
        </div>

        {/* Selector de Mesas - Scroll Horizontal Táctil */}
        <div className="bg-slate-50 p-4 border-b">
          <p className="text-[9px] font-black uppercase text-slate-400 mb-3 ml-1 tracking-widest">Seleccionar Mesa</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {["1", "2", "3", "4", "5", "6", "7", "8", "10", "11", "Bar 1", "Bar 2"].map(table => (
              <Button 
                key={table} 
                variant={selectedTable === table ? "default" : "outline"} 
                className={cn(
                  "min-w-[70px] h-14 rounded-2xl font-black text-sm transition-all active:scale-95 shadow-sm",
                  selectedTable === table ? "bg-primary scale-105" : "bg-white"
                )}
                onClick={() => setSelectedTable(table)}
              >
                {table}
              </Button>
            ))}
          </div>
        </div>

        {/* Buscador y Categorías */}
        <div className="p-4 space-y-4 shadow-sm bg-white z-10">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
            <Input 
              placeholder="Buscar plato o bebida..." 
              className="pl-12 h-14 rounded-2xl bg-slate-50 border-none text-base font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            {categories.map(cat => (
              <Button 
                key={cat} 
                variant={activeCategory === cat ? "default" : "ghost"} 
                className={cn(
                  "rounded-xl font-black text-[10px] uppercase tracking-widest px-6 h-11 whitespace-nowrap border border-transparent",
                  activeCategory === cat ? "shadow-lg" : "bg-slate-50"
                )}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Grid de Platos */}
        <ScrollArea className="flex-1 p-4 md:p-6">
          {menuLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-24">
              {filteredMenu.map(item => (
                <Card 
                  key={item.id} 
                  className={cn(
                    "cursor-pointer group active:scale-95 transition-all duration-200 border-slate-100 rounded-[2rem] shadow-md overflow-hidden",
                    !item.available && "opacity-40 grayscale pointer-events-none"
                  )} 
                  onClick={() => addToCart(item)}
                >
                  <div className="aspect-square relative overflow-hidden bg-slate-50">
                    <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/400/400`} alt={item.name} className="object-cover w-full h-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center">
                       <Badge className="bg-primary text-white font-black px-2 py-0.5 rounded-lg text-[9px]">{formatCurrencyDetailed(item.price)}</Badge>
                    </div>
                  </div>
                  <CardContent className="p-4 bg-white">
                    <p className="font-black text-[11px] md:text-xs text-slate-900 uppercase tracking-tight line-clamp-2 h-8 leading-tight">{item.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* CARRITO (DERECHA / FULL MOBILE) */}
      <Card className={cn(
        "lg:col-span-4 rounded-none border-none lg:border-l flex flex-col shadow-2xl bg-white transition-all duration-500 z-30",
        showCartMobile ? "fixed inset-0 h-full w-full" : "hidden lg:flex"
      )}>
        <CardHeader className="bg-slate-900 text-white p-6 shrink-0">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <ShoppingCart className="h-6 w-6 text-primary" />
              <CardTitle className="text-xl font-black uppercase tracking-tighter">Pedido Mesa {selectedTable || '?'}</CardTitle>
            </div>
            <Button variant="ghost" className="lg:hidden text-white hover:bg-white/10" onClick={() => setShowCartMobile(false)}>
              <X className="h-6 w-6" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col bg-slate-50/30">
          <ScrollArea className="flex-1">
            {cart.length === 0 ? (
              <div className="py-24 text-center px-10 opacity-20">
                <UtensilsCrossed className="h-16 w-16 mx-auto mb-4" />
                <p className="font-black uppercase text-xs tracking-[0.2em]">Comanda Vacía</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {cart.map(item => (
                  <div key={item.id} className="p-6 bg-white hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <p className="font-black text-xs text-slate-900 uppercase pr-4">{item.name}</p>
                      <button onClick={() => setCart(prev => prev.filter(i => i.id !== item.id))} className="text-slate-300 hover:text-destructive transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center bg-slate-50 rounded-2xl p-1.5 border">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-10 w-10 rounded-xl hover:bg-white shadow-sm"
                          onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i))}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center text-sm font-black text-primary">{item.quantity}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-10 w-10 rounded-xl hover:bg-white shadow-sm"
                          onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="font-black text-slate-900 text-lg tracking-tighter">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-6 md:p-8 bg-white border-t flex flex-col gap-6 shrink-0">
          <div className="w-full flex justify-between items-end border-b pb-6">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Total Estimado</span>
            <span className="text-4xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(total)}</span>
          </div>
          <Button 
            className="w-full h-20 bg-primary hover:bg-primary/90 text-white rounded-[1.8rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 transition-all active:scale-95 flex gap-4"
            disabled={cart.length === 0 || !selectedTable || isFinishing}
            onClick={handleSendToKitchen}
          >
            {isFinishing ? <Loader2 className="animate-spin h-8 w-8" /> : <><ChefHat className="h-8 w-8" /> Enviar a Cocina</>}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
