
"use client"

import { useState } from "react"
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Printer, 
  CreditCard, 
  FileCheck,
  Plus,
  Minus,
  UtensilsCrossed,
  LayoutGrid,
  ChefHat,
  Loader2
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
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, where, addDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { formatCurrency, formatCurrencyDetailed } from "@/lib/utils"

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
  
  const [customerName, setCustomerName] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [customerTaxId, setCustomerTaxId] = useState("")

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
    <div className="flex h-[calc(100vh-64px)] bg-white">
      <div className="flex-1 p-8 flex flex-col gap-8 overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar en la carta..." 
              className="pl-12 h-14 rounded-[1.5rem] bg-slate-50 border-none shadow-none"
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

        <div className="flex items-center gap-6 py-4 px-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 shadow-sm">
          <LayoutGrid className="h-4 w-4 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Layout de Mesas</span>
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

        <ScrollArea className="flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="font-black text-primary uppercase text-[10px]">Cargando carta...</p>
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
                      <Badge className="bg-white text-primary font-black px-4 py-1.5 shadow-xl border-none rounded-full text-xs">{formatCurrency(item.price)}</Badge>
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

      <Card className="w-[450px] rounded-none border-y-0 border-r-0 flex flex-col shadow-2xl border-l-slate-100">
        <CardHeader className="border-b bg-slate-50/50 py-8 px-8">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-3 text-2xl font-black text-slate-900 uppercase tracking-tighter">
              <ShoppingCart className="h-7 w-7 text-primary" /> Comanda
            </CardTitle>
            {selectedTable && (
              <Badge className="bg-primary text-white font-black text-xs px-4 py-1.5 rounded-full animate-pulse shadow-lg">MESA #{selectedTable}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 bg-white">
          <ScrollArea className="h-full">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-48 text-slate-200 text-center px-12 opacity-40">
                <UtensilsCrossed className="h-24 w-24 mb-6" />
                <p className="font-black text-xl uppercase tracking-widest">Carrito Vacío</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {cart.map(item => (
                  <div key={item.id} className="p-8 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="font-black text-sm text-slate-900 uppercase">{item.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold italic mt-1">{formatCurrencyDetailed(item.price)} / unidad</p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-200 hover:text-destructive hover:bg-destructive/10 rounded-full" onClick={() => removeFromCart(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center bg-white rounded-2xl border border-slate-100 p-1.5 shadow-sm">
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-slate-50" onClick={() => updateQuantity(item.id, -1)}><Minus className="h-4 w-4" /></Button>
                        <span className="w-12 text-center text-sm font-black text-primary">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-slate-50" onClick={() => updateQuantity(item.id, 1)}><Plus className="h-4 w-4" /></Button>
                      </div>
                      <p className="font-black text-slate-900 text-xl tracking-tighter">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-8 bg-slate-50/50 flex flex-col gap-6">
          <div className="w-full space-y-3">
            <div className="flex justify-between text-[10px] text-slate-400 font-black tracking-widest uppercase">
              <span>Subtotal ERP</span>
              <span>{formatCurrencyDetailed(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-black tracking-widest uppercase">
              <span>Impuesto (15%)</span>
              <span>{formatCurrencyDetailed(tax)}</span>
            </div>
            <div className="flex justify-between text-4xl font-black text-primary border-t-4 border-primary/10 pt-6 mt-4 tracking-tighter">
              <span>TOTAL</span>
              <span>{formatCurrencyDetailed(total)}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button variant="outline" className="h-16 border-slate-200 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-white" disabled={cart.length === 0}>
              <ChefHat className="mr-3 h-5 w-5" /> Cocina
            </Button>
            <Button className="h-16 bg-secondary hover:bg-secondary/90 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl shadow-secondary/20" disabled={cart.length === 0} onClick={() => setIsBillingOpen(true)}>
              <CreditCard className="mr-3 h-5 w-5" /> Cobrar
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
