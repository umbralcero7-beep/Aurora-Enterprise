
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
  Receipt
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

// Mock Menu Data (to be replaced by Firestore later)
const MOCK_MENU = [
  { id: "1", name: "Hamburguesa Aurora", price: 12.50, category: "Platos Fuertes", image: "https://picsum.photos/seed/burger/200/200" },
  { id: "2", name: "Pizza Margarita", price: 15.00, category: "Platos Fuertes", image: "https://picsum.photos/seed/pizza/200/200" },
  { id: "3", name: "Cerveza Artesanal", price: 6.00, category: "Bebidas", image: "https://picsum.photos/seed/beer/200/200" },
  { id: "4", name: "Limonada Natural", price: 3.50, category: "Bebidas", image: "https://picsum.photos/seed/juice/200/200" },
  { id: "5", name: "Tiramisú", price: 7.50, category: "Postres", image: "https://picsum.photos/seed/cake/200/200" },
  { id: "6", name: "Ensalada César", price: 9.00, category: "Entradas", image: "https://picsum.photos/seed/salad/200/200" },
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
  const [invoiceType, setInvoiceType] = useState<"fiscal" | "electronic">("fiscal")
  const [customerName, setCustomerName] = useState("")
  const [customerTaxId, setCustomerTaxId] = useState("")

  const filteredMenu = MOCK_MENU.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
  const tax = subtotal * 0.15 // Example 15% tax
  const total = subtotal + tax

  const handleProcessBill = () => {
    // Logic for generating fiscal signature and invoice number
    setIsBillingOpen(false)
    window.print() // Simple print simulation
    setCart([])
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-muted/20">
      {/* Menu Area */}
      <div className="flex-1 p-6 flex flex-col gap-6">
        <div className="flex justify-between items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder={t.pos.search} 
              className="pl-10 bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-white">Todos</Badge>
            <Badge variant="outline" className="bg-white">Entradas</Badge>
            <Badge variant="outline" className="bg-white">Bebidas</Badge>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-6">
            {filteredMenu.map(item => (
              <Card 
                key={item.id} 
                className="cursor-pointer hover:border-primary transition-all group"
                onClick={() => addToCart(item)}
              >
                <div className="aspect-square relative overflow-hidden rounded-t-lg">
                  <img src={item.image} alt={item.name} className="object-cover w-full h-full group-hover:scale-110 transition-transform" />
                  <Badge className="absolute top-2 right-2 bg-primary/90">${item.price.toFixed(2)}</Badge>
                </div>
                <CardContent className="p-3">
                  <p className="font-bold text-sm line-clamp-1">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.category}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Cart Area */}
      <Card className="w-96 rounded-none border-y-0 border-r-0 flex flex-col shadow-xl">
        <CardHeader className="border-b bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShoppingCart className="h-5 w-5 text-primary" />
            {t.pos.cart}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-20 text-muted-foreground opacity-50">
                <Receipt className="h-12 w-12 mb-2" />
                <p>{t.pos.emptyCart}</p>
              </div>
            ) : (
              <div className="divide-y">
                {cart.map(item => (
                  <div key={item.id} className="p-4 flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <p className="font-bold text-sm">{item.name}</p>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeFromCart(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center border rounded-md">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, -1)}><Minus className="h-3 w-3" /></Button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, 1)}><Plus className="h-3 w-3" /></Button>
                      </div>
                      <p className="font-mono text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 bg-muted/10 flex flex-col gap-4">
          <div className="w-full space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Tax (15%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-black text-primary border-t pt-2">
              <span>{t.pos.total}</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          <Button 
            className="w-full h-12 text-lg bg-secondary hover:bg-secondary/90 font-bold"
            disabled={cart.length === 0}
            onClick={() => setIsBillingOpen(true)}
          >
            <CreditCard className="mr-2 h-5 w-5" />
            {t.pos.checkout}
          </Button>
        </CardFooter>
      </Card>

      {/* Checkout Dialog */}
      <Dialog open={isBillingOpen} onOpenChange={setIsBillingOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-secondary" />
              Facturación de Pedido
            </DialogTitle>
            <DialogDescription>Seleccione el tipo de documento legal a emitir.</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="fiscal" onValueChange={(v) => setInvoiceType(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="fiscal">{t.pos.fiscal}</TabsTrigger>
              <TabsTrigger value="electronic">{t.pos.electronic}</TabsTrigger>
            </TabsList>
            <TabsContent value="fiscal" className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-bold">Nombre/Razón Social</label>
                <Input placeholder="Consumidor Final" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">RUC / NIT / Cédula</label>
                <Input placeholder="000-000-000" value={customerTaxId} onChange={(e) => setCustomerTaxId(e.target.value)} />
              </div>
            </TabsContent>
            <TabsContent value="electronic" className="space-y-4 pt-4">
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-lg">
                <p className="text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Conectado con el sistema de impuestos nacional.
                </p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">Correo Electrónico para envío</label>
                <Input type="email" placeholder="cliente@ejemplo.com" />
              </div>
            </TabsContent>
          </Tabs>

          <div className="p-4 bg-muted rounded-lg space-y-2 font-mono text-sm mt-4">
            <div className="flex justify-between"><span>TOTAL A COBRAR:</span> <span className="font-bold">${total.toFixed(2)}</span></div>
            <div className="text-[10px] text-muted-foreground italic text-center border-t pt-2">
              Este documento cumple con las normativas fiscales vigentes.
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsBillingOpen(false)}>{t.common.cancel}</Button>
            <Button className="bg-primary" onClick={handleProcessBill}>
              <Printer className="mr-2 h-4 w-4" />
              Procesar e Imprimir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm;
            font-family: monospace;
          }
        }
      `}</style>
    </div>
  )
}
