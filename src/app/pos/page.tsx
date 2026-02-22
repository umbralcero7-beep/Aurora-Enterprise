
"use client"

import { useState, useMemo } from "react"
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Printer, 
  CreditCard, 
  FileCheck,
  Plus,
  Minus,
  CheckCircle2,
  Receipt,
  UtensilsCrossed,
  LayoutGrid,
  ChefHat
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
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

// Platos de ejemplo orientados a restaurante
const MOCK_MENU = [
  { id: "1", name: "Hamburguesa Aurora", price: 14.50, category: "Platos Fuertes", image: "https://picsum.photos/seed/burger/200/200" },
  { id: "2", name: "Pizza Margarita Pro", price: 12.00, category: "Platos Fuertes", image: "https://picsum.photos/seed/pizza/200/200" },
  { id: "3", name: "Cerveza Artesanal", price: 6.50, category: "Bebidas", image: "https://picsum.photos/seed/beer/200/200" },
  { id: "4", name: "Limonada Cero", price: 3.50, category: "Bebidas", image: "https://picsum.photos/seed/juice/200/200" },
  { id: "5", name: "Tiramisú de la Casa", price: 8.50, category: "Postres", image: "https://picsum.photos/seed/cake/200/200" },
  { id: "6", name: "Ensalada César", price: 10.00, category: "Entradas", image: "https://picsum.photos/seed/salad/200/200" },
  { id: "7", name: "Alitas BBQ (x10)", price: 15.00, category: "Entradas", image: "https://picsum.photos/seed/wings/200/200" },
  { id: "8", name: "Vino Tinto Roble", price: 25.00, category: "Bebidas", image: "https://picsum.photos/seed/wine/200/200" },
]

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

export default function POSPage() {
  const { t } = useLanguage()
  const [searchTerm, setSearchTerm] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [isBillingOpen, setIsBillingOpen] = useState(false)
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  
  const categories = ["Todos", "Entradas", "Platos Fuertes", "Bebidas", "Postres"]
  const [activeCategory, setActiveCategory] = useState("Todos")

  const filteredMenu = MOCK_MENU.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = activeCategory === "Todos" || item.category === activeCategory
    return matchesSearch && matchesCategory
  })

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1 }]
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

  const handleProcessBill = () => {
    setIsBillingOpen(false)
    window.print() 
    setCart([])
    setSelectedTable(null)
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-muted/20">
      {/* Menu Area */}
      <div className="flex-1 p-6 flex flex-col gap-6 overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder={t.pos.search} 
              className="pl-10 bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 bg-white p-1 rounded-lg shadow-sm">
            {categories.map(cat => (
              <Button 
                key={cat} 
                variant={activeCategory === cat ? "default" : "ghost"}
                size="sm"
                className="text-xs h-8"
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 py-2 border-b">
          <LayoutGrid className="h-4 w-4 text-primary" />
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Seleccionar Mesa</span>
          <div className="flex gap-2">
            {["1", "2", "3", "4", "5", "Bar"].map(table => (
              <Button 
                key={table}
                variant={selectedTable === table ? "default" : "outline"}
                size="sm"
                className="w-12 h-8 text-[10px] font-bold"
                onClick={() => setSelectedTable(table)}
              >
                {table}
              </Button>
            ))}
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-12">
            {filteredMenu.map(item => (
              <Card 
                key={item.id} 
                className="cursor-pointer hover:border-primary transition-all group overflow-hidden border-primary/10"
                onClick={() => addToCart(item)}
              >
                <div className="aspect-[4/3] relative overflow-hidden">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                  <Badge className="absolute top-2 right-2 bg-primary/90 font-black">${item.price.toFixed(2)}</Badge>
                </div>
                <CardContent className="p-3">
                  <p className="font-bold text-sm line-clamp-1">{item.name}</p>
                  <p className="text-[10px] uppercase tracking-tighter text-muted-foreground font-black">{item.category}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Cart Area */}
      <Card className="w-[400px] rounded-none border-y-0 border-r-0 flex flex-col shadow-2xl border-l-primary/10">
        <CardHeader className="border-b bg-primary/5 py-4">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2 text-lg font-headline font-bold text-primary">
              <ShoppingCart className="h-5 w-5" />
              {t.pos.cart}
            </CardTitle>
            {selectedTable && (
              <Badge variant="secondary" className="bg-secondary text-secondary-foreground font-black">
                MESA #{selectedTable}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-32 text-muted-foreground opacity-30 text-center px-8">
                <UtensilsCrossed className="h-16 w-16 mb-4" />
                <p className="font-bold text-lg leading-tight uppercase tracking-widest">{t.pos.emptyCart}</p>
                <p className="text-xs mt-2">Selecciona un plato del menú para comenzar la comanda.</p>
              </div>
            ) : (
              <div className="divide-y divide-primary/5">
                {cart.map(item => (
                  <div key={item.id} className="p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-bold text-sm text-primary">{item.name}</p>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive/50 hover:text-destructive" onClick={() => removeFromCart(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center bg-muted rounded-lg border">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, -1)}><Minus className="h-3 w-3" /></Button>
                        <span className="w-8 text-center text-xs font-black">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, 1)}><Plus className="h-3 w-3" /></Button>
                      </div>
                      <p className="font-black text-primary text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 bg-muted/20 flex flex-col gap-4">
          <div className="w-full space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground font-bold">
              <span>SUBTOTAL</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground font-bold">
              <span>IMPUESTOS (15%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-2xl font-black text-primary border-t-2 border-primary/10 pt-3 mt-2">
              <span>{t.pos.total}</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 w-full">
            <Button 
              variant="outline"
              className="h-12 border-primary/20 text-primary font-bold"
              disabled={cart.length === 0}
              onClick={() => window.alert("Comanda enviada a cocina.")}
            >
              <ChefHat className="mr-2 h-4 w-4" /> Cocina
            </Button>
            <Button 
              className="h-12 bg-secondary hover:bg-secondary/90 font-black shadow-lg"
              disabled={cart.length === 0}
              onClick={() => setIsBillingOpen(true)}
            >
              <CreditCard className="mr-2 h-4 w-4" /> {t.pos.checkout}
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Billing Dialog */}
      <Dialog open={isBillingOpen} onOpenChange={setIsBillingOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary font-bold">
              <FileCheck className="h-5 w-5 text-secondary" />
              Facturación de Comanda
            </DialogTitle>
            <DialogDescription>Generar documento fiscal para la Mesa #{selectedTable || 'S/N'}.</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="fiscal" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-muted h-12 p-1">
              <TabsTrigger value="fiscal" className="font-bold">{t.pos.fiscal}</TabsTrigger>
              <TabsTrigger value="electronic" className="font-bold">{t.pos.electronic}</TabsTrigger>
            </TabsList>
            <TabsContent value="fiscal" className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest opacity-60">Cliente / Razón Social</label>
                <Input placeholder="Consumidor Final" className="h-11" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest opacity-60">RUC / NIT / Cédula</label>
                <Input placeholder="S/N" className="h-11" />
              </div>
            </TabsContent>
            <TabsContent value="electronic" className="space-y-4 pt-4">
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                <p className="text-xs text-emerald-800 flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-4 w-4" />
                  Validación DGI / SAT activa.
                </p>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest opacity-60">Correo para envío XML</label>
                <Input type="email" placeholder="cliente@ejemplo.com" className="h-11" />
              </div>
            </TabsContent>
          </Tabs>

          <div className="p-4 bg-primary text-primary-foreground rounded-xl space-y-2 font-mono text-sm mt-4 shadow-inner">
            <div className="flex justify-between border-b border-white/20 pb-2">
              <span className="opacity-70">TOTAL SERVICIO:</span> 
              <span className="font-black text-lg">${total.toFixed(2)}</span>
            </div>
            <p className="text-[9px] opacity-60 text-center uppercase tracking-tighter pt-1">
              Documento habilitado para créditos fiscales vigentes.
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 mt-6">
            <Button variant="ghost" onClick={() => setIsBillingOpen(false)} className="font-bold">{t.common.cancel}</Button>
            <Button className="bg-primary hover:bg-primary/90 font-black px-8" onClick={handleProcessBill}>
              <Printer className="mr-2 h-4 w-4" /> FINALIZAR E IMPRIMIR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
