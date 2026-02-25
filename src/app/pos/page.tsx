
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
  UserCheck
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
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { formatCurrencyDetailed } from "@/lib/utils"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

export default function POSPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { toast } = useToast()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [isBillingOpen, setIsBillingOpen] = useState(false)
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  
  const [activeCategory, setActiveCategory] = useState("Todos")
  const categories = ["Todos", "Entradas", "Platos Fuertes", "Bebidas", "Postres"]

  const menuQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "menu"), where("available", "==", true))
  }, [db])

  const { data: menuItems, loading } = useCollection(menuQuery)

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
    toast({
      title: "Plato Añadido",
      description: `${item.name} se agregó a la comanda.`,
    })
  }

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = Math.max(1, i.quantity + delta)
        return { ...i, quantity: newQty }
      }
      return i
    }))
  }

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id))
  }

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  const tax = subtotal * 0.15 
  const total = subtotal + tax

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
              <Button 
                key={cat} 
                variant={activeCategory === cat ? "default" : "ghost"}
                size="sm"
                className="text-[10px] font-black uppercase tracking-widest h-10 px-6 rounded-[1rem]"
                onClick={() => setActiveCategory(cat)}
              >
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
                <Button 
                  key={table}
                  variant={selectedTable === table ? "default" : "outline"}
                  size="sm"
                  className="w-14 h-11 text-xs font-black shadow-none rounded-xl"
                  onClick={() => setSelectedTable(table)}
                >
                  {table}
                </Button>
              ))}
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-3">
             <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[9px] font-black uppercase text-emerald-600 tracking-widest">Sincronización Aurora</span>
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
                <Card 
                  key={item.id} 
                  className="cursor-pointer group overflow-hidden border-slate-100 rounded-[2rem] shadow-lg hover:shadow-2xl hover:border-primary/20 transition-all duration-500"
                  onClick={() => addToCart(item)}
                >
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img 
                      src={item.imageUrl || `https://picsum.photos/seed/${item.id}/400/300`} 
                      alt={item.name} 
                      className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-white text-primary font-black px-4 py-1.5 shadow-xl border-none rounded-full text-xs">
                        {formatCurrencyDetailed(item.price)}
                      </Badge>
                    </div>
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
            {selectedTable && (
              <Badge className="bg-primary text-white font-black text-[10px] px-5 py-2 rounded-full shadow-lg">MESA {selectedTable}</Badge>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full">
            {/* Cero Hybrid Edge: Strategic Upselling Panel */}
            <div className="p-8 bg-slate-900 mx-8 mt-8 rounded-[1.8rem] text-white space-y-4 shadow-xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
               <div className="flex items-center gap-3 relative z-10">
                 <BrainCircuit className="h-5 w-5 text-primary" />
                 <span className="text-[9px] font-black uppercase tracking-widest text-primary">Inteligencia Híbrida</span>
               </div>
               <div className="space-y-2 relative z-10">
                 <p className="text-[11px] font-bold italic text-slate-300">
                   "Cruza costos ERP con CRM. Sugiere un upselling de bebida premium para optimizar el ROI de este pedido."
                 </p>
                 <Button variant="outline" className="w-full h-10 border-white/10 text-white hover:bg-white/5 rounded-xl font-black text-[9px] uppercase tracking-widest">
                   Ver Sugerencia Cero <ArrowUpRight className="ml-2 h-3 w-3" />
                 </Button>
               </div>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-32 text-slate-200 text-center px-12 opacity-30">
                <UtensilsCrossed className="h-20 w-20 mb-6" />
                <p className="font-black text-sm uppercase tracking-widest">Esperando Selección...</p>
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
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-200 hover:text-destructive hover:bg-destructive/10 rounded-full" onClick={() => removeFromCart(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center bg-white rounded-2xl border border-slate-100 p-1 shadow-sm">
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={() => updateQuantity(item.id, -1)}><Minus className="h-4 w-4" /></Button>
                        <span className="w-12 text-center text-sm font-black text-primary">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={() => updateQuantity(item.id, 1)}><Plus className="h-4 w-4" /></Button>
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
            <div className="flex justify-between text-[10px] text-slate-400 font-black tracking-widest uppercase">
              <span>Subtotal ERP</span>
              <span>{formatCurrencyDetailed(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-black tracking-widest uppercase">
              <span>Impuesto (15%)</span>
              <span>{formatCurrencyDetailed(tax)}</span>
            </div>
            <div className="flex justify-between text-5xl font-black text-primary pt-8 border-t-4 border-primary/10 tracking-tighter">
              <span className="text-xl mt-2">TOTAL</span>
              <span>{formatCurrencyDetailed(total)}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button variant="outline" className="h-16 border-slate-200 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-white" disabled={cart.length === 0}>
              <ChefHat className="mr-3 h-5 w-5" /> Mandar a Cocina
            </Button>
            <Button className="h-16 bg-secondary hover:bg-secondary/90 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-secondary/20" disabled={cart.length === 0} onClick={() => setIsBillingOpen(true)}>
              <CreditCard className="mr-3 h-5 w-5" /> Finalizar & Cobrar
            </Button>
          </div>

          <div className="flex items-center justify-center gap-3 opacity-30 group cursor-help">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-[8px] font-black uppercase tracking-[0.4em] text-slate-500">Transacción Auditada por Cero</span>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
