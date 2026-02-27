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
  }

  const handleSendToKitchen = async () => {
    if (!db || cart.length === 0 || !selectedTable || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Acción Requerida", description: "Selecciona una mesa y añade platos." })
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
      toast({ title: "Comanda Enviada", description: `Mesa ${selectedTable} enviada a cocina.` })
      setCart([])
      setSelectedTable(null)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  const total = subtotal * 1.15

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 h-screen lg:h-[calc(100vh-64px)] bg-white font-body overflow-hidden">
      {/* Menu Area */}
      <div className="lg:col-span-8 p-4 md:p-8 flex flex-col gap-6 overflow-hidden">
        <div className="flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-3">
              <LayoutGrid className="h-6 w-6 text-primary" />
              Nueva Comanda
            </h1>
            <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">{effectiveVenueName}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 py-4 px-6 bg-slate-50 rounded-2xl border border-slate-100 overflow-x-auto no-scrollbar shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <UtensilsCrossed className="h-4 w-4 text-primary" />
            <span className="text-[9px] font-black uppercase text-slate-400">Seleccionar Mesa</span>
          </div>
          <div className="flex gap-2">
            {["1", "2", "3", "4", "5", "6", "7", "8", "Bar"].map(table => (
              <Button 
                key={table} 
                variant={selectedTable === table ? "default" : "outline"} 
                size="sm" 
                className="w-12 h-10 text-[10px] font-black rounded-xl transition-all" 
                onClick={() => setSelectedTable(table)}
              >
                {table}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 shrink-0">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar platos o bebidas..." 
              className="pl-12 h-12 md:h-14 rounded-2xl bg-slate-50 border-none shadow-none text-sm font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-1.5 bg-slate-50 p-1.5 rounded-2xl border border-slate-100 overflow-x-auto no-scrollbar scroll-smooth">
            {categories.map(cat => (
              <Button 
                key={cat} 
                variant={activeCategory === cat ? "default" : "ghost"} 
                size="sm" 
                className="text-[9px] font-black uppercase tracking-widest h-10 px-6 rounded-xl whitespace-nowrap transition-all" 
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        <ScrollArea className="flex-1 pr-2 no-scrollbar">
          {menuLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-10">
              {filteredMenu.map(item => (
                <Card 
                  key={item.id} 
                  className={cn(
                    "cursor-pointer group overflow-hidden border-slate-100 rounded-[1.5rem] md:rounded-[2rem] shadow-lg hover:shadow-2xl transition-all duration-500",
                    !item.available && "opacity-50 grayscale"
                  )} 
                  onClick={() => addToCart(item)}
                >
                  <div className="aspect-[4/3] relative overflow-hidden bg-slate-50">
                    <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/400/300`} alt={item.name} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-white/90 backdrop-blur-md text-primary font-black px-3 py-1 shadow-xl border-none rounded-full text-[10px]">{formatCurrencyDetailed(item.price)}</Badge>
                    </div>
                  </div>
                  <CardContent className="p-3 md:p-6 bg-white">
                    <p className="font-black text-xs md:text-sm text-slate-900 uppercase tracking-tight line-clamp-1">{item.name}</p>
                    <p className="text-[8px] md:text-[9px] uppercase tracking-widest text-slate-400 font-black mt-1">{item.category}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Cart Area */}
      <Card className="lg:col-span-4 rounded-none border-y-0 border-x-0 lg:border-l-slate-100 flex flex-col shadow-2xl bg-white h-auto max-h-[50vh] lg:max-h-full lg:h-full z-10 shrink-0">
        <CardHeader className="border-b bg-slate-50/50 py-4 px-6 md:px-10 shrink-0">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-3 text-lg md:text-2xl font-black text-slate-900 uppercase">
              <ShoppingCart className="h-5 w-5 text-primary" />
              Pedido Actual
            </CardTitle>
            {selectedTable && (
              <Badge className="bg-primary text-white font-black px-4 py-1.5 rounded-full uppercase text-[10px]">Mesa {selectedTable}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col min-h-0">
          <ScrollArea className="flex-1">
            {cart.length === 0 ? (
              <div className="py-12 md:py-24 text-center px-10">
                <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 text-slate-100" />
                <p className="text-[10px] font-black uppercase text-slate-300">Selecciona platos de la carta</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {cart.map(item => (
                  <div key={item.id} className="p-4 md:p-8 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <p className="font-black text-xs md:text-sm text-slate-900 uppercase truncate pr-4">{item.name}</p>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-200 hover:text-destructive" onClick={() => setCart(prev => prev.filter(i => i.id !== item.id))}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center bg-white rounded-xl border border-slate-100 p-1 shadow-sm">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i))}><Minus className="h-3 w-3" /></Button>
                        <span className="w-8 text-center text-xs font-black text-primary">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))}><Plus className="h-3 w-3" /></Button>
                      </div>
                      <p className="font-black text-slate-900 text-lg tracking-tighter">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 md:p-10 bg-slate-50/50 flex flex-col gap-6 shrink-0">
          <div className="w-full flex justify-between text-2xl md:text-4xl font-black text-primary pt-4 border-t-4 border-primary/10 tracking-tighter">
            <span className="text-[10px] mt-1 uppercase opacity-50">Total Est.</span>
            <span>{formatCurrencyDetailed(total)}</span>
          </div>
          <Button 
            className="w-full h-14 md:h-20 bg-primary hover:bg-primary/90 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl transition-all active:scale-95" 
            disabled={cart.length === 0 || !selectedTable || isFinishing} 
            onClick={handleSendToKitchen}
          >
            {isFinishing ? <Loader2 className="animate-spin h-6 w-6" /> : <><ChefHat className="mr-3 h-6 w-6" /> Enviar a Cocina</>}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
