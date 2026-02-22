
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
  ChefHat,
  User,
  Mail,
  Fingerprint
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
import { Label } from "@/components/ui/label"

// Platos de ejemplo orientados a restaurante ERP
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
  
  // CRM States
  const [customerName, setCustomerName] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [customerTaxId, setCustomerTaxId] = useState("")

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
    // Aquí se integraría la lógica CRM para guardar al cliente en Firestore
    setIsBillingOpen(false)
    window.print() 
    setCart([])
    setSelectedTable(null)
    setCustomerName("")
    setCustomerEmail("")
    setCustomerTaxId("")
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-muted/20">
      {/* Menu Area (ERP Side) */}
      <div className="flex-1 p-6 flex flex-col gap-6 overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder={t.pos.search} 
              className="pl-10 bg-white border-primary/10 shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 bg-white p-1 rounded-lg shadow-sm border border-primary/5">
            {categories.map(cat => (
              <Button 
                key={cat} 
                variant={activeCategory === cat ? "default" : "ghost"}
                size="sm"
                className="text-xs h-8 font-bold"
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 py-3 px-4 bg-white rounded-xl border border-primary/5 shadow-sm">
          <LayoutGrid className="h-4 w-4 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Estado de Mesas</span>
          <div className="flex gap-2">
            {["1", "2", "3", "4", "5", "Bar"].map(table => (
              <Button 
                key={table}
                variant={selectedTable === table ? "default" : "outline"}
                size="sm"
                className="w-12 h-9 text-xs font-black shadow-sm"
                onClick={() => setSelectedTable(table)}
              >
                {table}
              </Button>
            ))}
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-12 px-1">
            {filteredMenu.map(item => (
              <Card 
                key={item.id} 
                className="cursor-pointer hover:border-primary transition-all group overflow-hidden border-primary/10 shadow-sm hover:shadow-md"
                onClick={() => addToCart(item)}
              >
                <div className="aspect-[4/3] relative overflow-hidden">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors" />
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-primary/90 font-black px-3 py-1 shadow-lg border-none">${item.price.toFixed(2)}</Badge>
                  </div>
                </div>
                <CardContent className="p-4 bg-white">
                  <p className="font-black text-sm text-primary line-clamp-1">{item.name}</p>
                  <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-black mt-1 opacity-70">{item.category}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Cart Area (Hybrid CRM/ERP) */}
      <Card className="w-[420px] rounded-none border-y-0 border-r-0 flex flex-col shadow-2xl border-l-primary/10">
        <CardHeader className="border-b bg-primary/5 py-5 px-6">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2 text-xl font-headline font-bold text-primary">
              <ShoppingCart className="h-6 w-6" />
              {t.pos.cart}
            </CardTitle>
            {selectedTable && (
              <Badge variant="secondary" className="bg-secondary text-secondary-foreground font-black text-xs px-3 py-1 animate-pulse">
                MESERO EN MESA #{selectedTable}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden bg-white">
          <ScrollArea className="h-full">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-40 text-muted-foreground opacity-20 text-center px-12">
                <UtensilsCrossed className="h-20 w-20 mb-6" />
                <p className="font-black text-xl uppercase tracking-widest leading-none">{t.pos.emptyCart}</p>
                <p className="text-[10px] mt-4 font-bold tracking-tighter">EL SISTEMA ESPERA COMANDAS PARA AUDITORÍA ERP.</p>
              </div>
            ) : (
              <div className="divide-y divide-primary/5">
                {cart.map(item => (
                  <div key={item.id} className="p-5 hover:bg-muted/30 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-black text-sm text-primary">{item.name}</p>
                        <p className="text-[10px] text-muted-foreground font-bold italic">${item.price.toFixed(2)} unit.</p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/40 hover:text-destructive hover:bg-destructive/10 rounded-full" onClick={() => removeFromCart(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center bg-muted/50 rounded-xl border border-primary/10 p-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white" onClick={() => updateQuantity(item.id, -1)}><Minus className="h-4 w-4" /></Button>
                        <span className="w-10 text-center text-sm font-black text-primary">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white" onClick={() => updateQuantity(item.id, 1)}><Plus className="h-4 w-4" /></Button>
                      </div>
                      <p className="font-black text-primary text-lg tracking-tighter">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 bg-muted/10 flex flex-col gap-5 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)]">
          <div className="w-full space-y-3">
            <div className="flex justify-between text-[10px] text-muted-foreground font-black tracking-widest uppercase">
              <span>SUBTOTAL (Base Imponible)</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground font-black tracking-widest uppercase">
              <span>IMPUESTOS (VAT/IVA 15%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-3xl font-black text-primary border-t-2 border-primary/20 pt-4 mt-2 tracking-tighter">
              <span>{t.pos.total}</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full">
            <Button 
              variant="outline"
              className="h-14 border-primary/30 text-primary font-black uppercase text-xs tracking-wider shadow-sm hover:bg-primary/5"
              disabled={cart.length === 0}
              onClick={() => window.alert("Comanda enviada a Cocina (ERP Update)")}
            >
              <ChefHat className="mr-2 h-5 w-5" /> Enviar a Cocina
            </Button>
            <Button 
              className="h-14 bg-secondary hover:bg-secondary/90 font-black uppercase text-xs tracking-wider shadow-xl"
              disabled={cart.length === 0}
              onClick={() => setIsBillingOpen(true)}
            >
              <CreditCard className="mr-2 h-5 w-5" /> {t.pos.checkout}
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Billing Dialog (CRM Focused) */}
      <Dialog open={isBillingOpen} onOpenChange={setIsBillingOpen}>
        <DialogContent className="max-w-md p-8">
          <DialogHeader className="space-y-3">
            <DialogTitle className="flex items-center gap-2 text-2xl text-primary font-black uppercase tracking-tighter">
              <FileCheck className="h-6 w-6 text-secondary" />
              Checkout & CRM
            </DialogTitle>
            <DialogDescription className="font-bold text-muted-foreground">
              Finalización de servicio para Mesa #{selectedTable || 'S/N'}. Registra los datos para el motor CRM Cero.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="fiscal" className="w-full mt-4">
            <TabsList className="grid w-full grid-cols-2 bg-muted/50 h-14 p-1 rounded-xl">
              <TabsTrigger value="fiscal" className="font-black text-xs uppercase tracking-widest">{t.pos.fiscal}</TabsTrigger>
              <TabsTrigger value="electronic" className="font-black text-xs uppercase tracking-widest">{t.pos.electronic}</TabsTrigger>
            </TabsList>
            
            <div className="pt-6 space-y-5">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 flex items-center gap-2">
                  <User className="h-3 w-3" /> Nombre del Cliente (CRM)
                </Label>
                <Input 
                  placeholder="Ej: María López" 
                  className="h-12 border-primary/10 bg-muted/10 font-bold" 
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              
              <TabsContent value="fiscal" className="space-y-4 m-0">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 flex items-center gap-2">
                    <Fingerprint className="h-3 w-3" /> RUC / NIT / Cédula
                  </Label>
                  <Input 
                    placeholder="S/N" 
                    className="h-12 border-primary/10 bg-muted/10 font-bold" 
                    value={customerTaxId}
                    onChange={(e) => setCustomerTaxId(e.target.value)}
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="electronic" className="space-y-4 m-0">
                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-emerald-800 font-bold leading-tight">
                    Validación DGI/SAT lista. El CRM enviará el XML automáticamente para seguimiento de lealtad.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 flex items-center gap-2">
                    <Mail className="h-3 w-3" /> Correo Electrónico
                  </Label>
                  <Input 
                    type="email" 
                    placeholder="cliente@ejemplo.com" 
                    className="h-12 border-primary/10 bg-muted/10 font-bold" 
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <div className="p-5 bg-primary text-primary-foreground rounded-2xl space-y-2 font-mono text-sm mt-6 shadow-2xl border border-white/10">
            <div className="flex justify-between items-center border-b border-white/20 pb-3">
              <span className="opacity-70 font-bold">TOTAL FINAL:</span> 
              <span className="font-black text-2xl tracking-tighter">${total.toFixed(2)}</span>
            </div>
            <p className="text-[8px] opacity-60 text-center uppercase font-black tracking-widest pt-2">
              AUDITADO POR MOTOR HÍBRIDO AURORA v2.0
            </p>
          </div>

          <DialogFooter className="gap-3 sm:gap-0 mt-8">
            <Button variant="ghost" onClick={() => setIsBillingOpen(false)} className="font-black text-xs uppercase flex-1 h-12">Descartar</Button>
            <Button className="bg-primary hover:bg-primary/90 font-black text-xs uppercase flex-1 h-12 shadow-lg" onClick={handleProcessBill}>
              <Printer className="mr-2 h-4 w-4" /> Finalizar & CRM
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
