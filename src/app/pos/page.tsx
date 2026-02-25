"use client"

import { useState } from "react"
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
  AlertCircle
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
import { collection, query, where, orderBy, addDoc, doc } from "firebase/firestore"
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
import { Textarea } from "@/components/ui/textarea"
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
  
  const [searchTerm, setSearchTerm] = useState("")
  const [cart, setSearchCart] = useState<CartItem[]>([])
  const [isKitchenPreviewOpen, setIsKitchenPreviewOpen] = useState(false)
  const [isFinishing, setIsFinishing] = useState(false)
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState("Todos")
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [tempNote, setTempNote] = useState("")

  const categories = ["Todos", "Entradas", "Platos Fuertes", "Bebidas", "Postres"]

  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);

  const isSupport = profile?.role === 'SUPPORT' || isSuperUser;
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = isSupport ? 'TODAS LAS SEDES' : (profile?.assignedVenue || 'Sede Central');

  const menuQuery = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "menu"))
    if (!effectiveBusinessId) return null
    return query(
      collection(db, "menu"),
      where("businessId", "==", effectiveBusinessId)
    )
  }, [db, effectiveBusinessId, isSupport])

  const customersQuery = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "customers"))
    if (!effectiveBusinessId) return null
    return query(
      collection(db, "customers"), 
      where("businessId", "==", effectiveBusinessId)
    )
  }, [db, effectiveBusinessId, isSupport])

  const { data: rawMenu, isLoading } = useCollection(menuQuery)
  const { data: rawCustomers } = useCollection(customersQuery)

  const menuItems = rawMenu ? [...rawMenu].sort((a, b) => (a.name || "").localeCompare(b.name || "")) : [];
  const customers = rawCustomers ? [...rawCustomers].sort((a, b) => (a.name || "").localeCompare(b.name || "")) : [];

  const filteredMenu = menuItems?.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = activeCategory === "Todos" || item.category === activeCategory
    return matchesSearch && matchesCategory
  }) || []

  const addToCart = (item: any) => {
    if (!item.available) {
      toast({ variant: "destructive", title: "Agotado", description: "Plato no disponible." })
      return
    }
    setSearchCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), quantity: 1, notes: "" }]
    })
  }

  const updateQuantity = (id: string, delta: number) => {
    setSearchCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
  }

  const removeFromCart = (id: string) => {
    setSearchCart(prev => prev.filter(i => i.id !== id))
  }

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  const tax = subtotal * 0.15 
  const total = subtotal + tax

  const handleSendToKitchen = async () => {
    if (!db || cart.length === 0 || !selectedTable || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Acción Requerida", description: "Selecciona una mesa." })
      return
    }
    setIsFinishing(true)
    try {
      await addDoc(collection(db, "orders"), {
        tableNumber: selectedTable,
        items: cart,
        total: total,
        status: "Open",
        createdAt: new Date().toISOString(),
        businessId: effectiveBusinessId,
        venueId: effectiveBusinessId,
        assignedVenue: effectiveVenueName,
        waiterName: user?.displayName || user?.email?.split('@')[0] || 'Sistema'
      })

      toast({ title: "Enviado a Cocina" })
      setIsKitchenPreviewOpen(true)
    } catch (error) {
      console.error(error)
    } finally {
      setIsFinishing(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row h-full lg:h-[calc(100vh-64px)] bg-white font-body overflow-auto lg:overflow-hidden">
      <div className="flex-1 p-4 md:p-8 flex flex-col gap-6 min-h-[500px]">
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-3">
              <ClipboardList className="h-7 w-7 text-primary" />
              Comandas • {effectiveVenueName}
            </h1>
            <Badge variant="outline" className="rounded-full border-slate-100 text-[8px] font-black uppercase px-3 py-1 tracking-widest hidden md:block">Validación de Stock Activa</Badge>
          </div>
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

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between py-4 px-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 shadow-sm gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-primary" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Mesa</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {["1", "2", "3", "4", "5", "Bar"].map(table => (
                <Button key={table} variant={selectedTable === table ? "default" : "outline"} size="sm" className="w-12 h-10 text-[10px] font-black shadow-none rounded-xl" onClick={() => setSelectedTable(table)}>
                  {table}
                </Button>
              ))}
            </div>
          </div>
          <div className="w-full md:w-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full md:w-auto rounded-xl h-11 border-slate-200 font-black text-[10px] uppercase tracking-widest px-6 bg-white">
                  <User className="mr-2 h-4 w-4 text-primary" />
                  {selectedCustomer ? selectedCustomer.name : "Vincular Invitado"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 rounded-2xl shadow-2xl p-2 bg-white">
                <div className="p-3 border-b border-slate-50 mb-2">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">CRM {effectiveVenueName}</p>
                </div>
                {customers?.map(c => (
                  <DropdownMenuItem key={c.id} onClick={() => setSelectedCustomer(c)} className="rounded-xl py-3 font-bold text-xs uppercase px-4 cursor-pointer">
                    {c.name} {c.tier === 'VIP' && <Badge className="ml-2 bg-secondary text-[8px] px-2">VIP</Badge>}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <ScrollArea className="flex-1">
          {isLoading ? (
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
      </div>

      <Card className="w-full lg:w-[480px] rounded-none border-y-0 border-x-0 lg:border-l-slate-100 flex flex-col shadow-2xl bg-white lg:h-full">
        <CardHeader className="border-b bg-slate-50/50 py-6 px-6 md:px-10">
          <CardTitle className="flex items-center gap-3 text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tighter">
            <ShoppingCart className="h-6 w-6 text-primary" /> Comanda
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full">
            <div className="p-6 md:p-8 bg-slate-900 mx-4 mt-6 rounded-[1.8rem] text-white space-y-4">
               <div className="flex items-center gap-3"><BrainCircuit className="h-5 w-5 text-primary" /><span className="text-[9px] font-black uppercase tracking-widest text-primary">Auditor Global</span></div>
               <div className="text-[10px] font-bold italic text-slate-300">
                 {isSupport ? '"Modo Súper Usuario: Creando comandas multi-sede."' : '"Calibrando comanda para máxima velocidad operativa."'}
               </div>
            </div>
            {cart.map(item => (
              <div key={item.id} className="p-6 md:p-8 hover:bg-slate-50 transition-colors border-b border-slate-50">
                <div className="flex justify-between items-start mb-4">
                  <p className="font-black text-xs md:text-sm text-slate-900 uppercase tracking-tight">{item.name}</p>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-200" onClick={() => removeFromCart(item.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center bg-white rounded-2xl border border-slate-100 p-1 shadow-sm">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, -1)}><Minus className="h-3 w-3" /></Button>
                    <span className="w-10 text-center text-xs font-black text-primary">{item.quantity}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, 1)}><Plus className="h-3 w-3" /></Button>
                  </div>
                  <p className="font-black text-slate-900 text-lg md:text-xl tracking-tighter">{formatCurrencyDetailed(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 md:p-10 bg-slate-50/50 flex flex-col gap-6">
          <div className="w-full space-y-3">
            <div className="flex justify-between text-3xl md:text-5xl font-black text-primary pt-6 border-t-4 border-primary/10 tracking-tighter"><span className="text-sm md:text-xl mt-1 uppercase">Total</span><span>{formatCurrencyDetailed(total)}</span></div>
          </div>
          <Button className="w-full h-16 md:h-20 bg-primary hover:bg-primary/90 rounded-2xl font-black uppercase text-xs md:text-sm tracking-[0.2em] shadow-2xl" disabled={cart.length === 0 || !selectedTable || isFinishing} onClick={handleSendToKitchen}>
            {isFinishing ? <Loader2 className="animate-spin h-6 w-6" /> : <><ChefHat className="mr-3 h-6 w-6" /> Enviar a Cocina</>}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}