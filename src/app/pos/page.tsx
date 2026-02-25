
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
  CheckCircle2,
  MessageSquare,
  Printer,
  X,
  Clock,
  ClipboardList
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
  const [isBillingOpen, setIsBillingOpen] = useState(false)
  const [isKitchenPreviewOpen, setIsKitchenPreviewOpen] = useState(false)
  const [isFinishing, setIsFinishing] = useState(false)
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState("Todos")
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null)
  
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [tempNote, setTempNote] = useState("")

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
    setSearchCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), quantity: 1, notes: "" }]
    })
    toast({ title: "Añadido a la Comanda", description: `${item.name} se agregó.` })
  }

  const updateQuantity = (id: string, delta: number) => {
    setSearchCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
  }

  const removeFromCart = (id: string) => {
    setSearchCart(prev => prev.filter(i => i.id !== id))
  }

  const saveNote = () => {
    if (!editingNoteId) return
    setSearchCart(prev => prev.map(i => i.id === editingNoteId ? { ...i, notes: tempNote } : i))
    setEditingNoteId(null)
    setTempNote("")
  }

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0)
  const tax = subtotal * 0.15 
  const total = subtotal + tax

  const handleSendToKitchen = async () => {
    if (!db || cart.length === 0 || !selectedTable) {
      toast({ variant: "destructive", title: "Mesa Requerida", description: "Selecciona una mesa para enviar la comanda." })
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
        venueId: "central",
        waiterName: user?.displayName || user?.email?.split('@')[0] || 'Sistema'
      })

      toast({
        title: "Enviado a Cocina",
        description: `Comanda Mesa ${selectedTable} en proceso.`,
      })
      setIsKitchenPreviewOpen(true)
    } catch (error) {
      console.error(error)
      toast({ variant: "destructive", title: "Error", description: "No se pudo establecer contacto con cocina." })
    } finally {
      setIsFinishing(false)
    }
  }

  const handlePrint = () => {
    const printContent = document.getElementById('printable-ticket');
    if (!printContent) return;
    
    const originalContent = document.body.innerHTML;
    const printWindow = window.open('', '', 'height=600,width=800');
    
    if (printWindow) {
      printWindow.document.write('<html><head><title>Comanda Técnica</title>');
      printWindow.document.write('<style>@media print { body { font-family: monospace; padding: 20px; } .no-print { display: none; } hr { border: 1px dashed #000; margin: 10px 0; } }</style>');
      printWindow.document.write('</head><body>');
      printWindow.document.write(printContent.innerHTML);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.print();
      printWindow.close();
    }
  };

  const handleFinishSale = async () => {
    if (!db || !paymentMethod || cart.length === 0) return
    setIsFinishing(true)
    try {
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
        description: `Cobro por ${paymentMethod} registrado.`,
      })
      
      setSearchCart([])
      setPaymentMethod(null)
      setSelectedTable(null)
      setSelectedCustomer(null)
      setIsBillingOpen(false)
    } catch (error) {
      console.error(error)
      toast({ variant: "destructive", title: "Error en Cobro", description: "Fallo en la sincronización fiscal." })
    } finally {
      setIsFinishing(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row h-full lg:h-[calc(100vh-64px)] bg-white font-body overflow-auto lg:overflow-hidden">
      {/* Menu Side */}
      <div className="flex-1 p-4 md:p-8 flex flex-col gap-6 md:gap-8 min-h-[500px]">
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-3">
              <ClipboardList className="h-7 w-7 text-primary" />
              Gestión de Comandas
            </h1>
            <Badge variant="outline" className="rounded-full border-slate-100 text-[8px] font-black uppercase px-3 py-1 tracking-widest hidden md:block">Protocolo de Servicio V3.0</Badge>
          </div>
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar platos o bebidas..." 
              className="pl-12 h-14 rounded-[1.5rem] bg-slate-50 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 text-sm font-bold"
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

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between py-4 px-6 md:px-8 bg-slate-50 rounded-[1.5rem] border border-slate-100 shadow-sm gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-primary" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Seleccionar Mesa</span>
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
                  {selectedCustomer ? selectedCustomer.name : "Vincular Cliente"}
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
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <ScrollArea className="flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="font-black text-primary uppercase text-[10px] tracking-widest">Sincronizando Carta...</p>
            </div>
          ) : filteredMenu.length === 0 ? (
             <div className="py-20 md:py-40 text-center space-y-6 opacity-30">
                <UtensilsCrossed className="h-16 w-16 mx-auto text-slate-300" />
                <p className="text-[10px] font-black uppercase tracking-widest italic">No hay platos disponibles en esta categoría.</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-20">
              {filteredMenu.map(item => (
                <Card key={item.id} className="cursor-pointer group overflow-hidden border-slate-100 rounded-[2rem] shadow-lg hover:shadow-2xl transition-all duration-500" onClick={() => addToCart(item)}>
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/400/300`} alt={item.name} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute top-3 right-3"><Badge className="bg-white text-primary font-black px-4 py-1.5 shadow-xl border-none rounded-full text-xs">{formatCurrencyDetailed(item.price)}</Badge></div>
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

      {/* Cart Side (Comanda) */}
      <Card className="w-full lg:w-[480px] rounded-none border-y-0 border-x-0 lg:border-l-slate-100 flex flex-col shadow-2xl bg-white lg:h-full">
        <CardHeader className="border-b bg-slate-50/50 py-6 md:py-8 px-6 md:px-10">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-3 text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tighter">
              <ShoppingCart className="h-6 w-6 md:h-7 md:h-7 text-primary" /> Comanda
            </CardTitle>
            <div className="flex flex-col items-end gap-2">
              {selectedTable ? (
                <Badge className="bg-primary text-white font-black text-[9px] px-4 py-1.5 rounded-full shadow-lg">MESA {selectedTable}</Badge>
              ) : (
                <Badge variant="outline" className="text-destructive border-destructive/20 font-black text-[8px] px-3 py-1 rounded-full animate-pulse">SIN MESA</Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 min-h-[300px] lg:min-h-0">
          <ScrollArea className="h-full">
            <div className="p-6 md:p-8 bg-slate-900 mx-4 md:mx-8 mt-6 md:mt-8 rounded-[1.8rem] text-white space-y-4 relative overflow-hidden">
               <div className="flex items-center gap-3 relative z-10"><BrainCircuit className="h-5 w-5 text-primary" /><span className="text-[9px] font-black uppercase tracking-widest text-primary">Asistente Mesero</span></div>
               <p className="text-[10px] md:text-[11px] font-bold italic text-slate-300 relative z-10">
                 {selectedCustomer 
                   ? `"Huésped ${selectedCustomer.name}: Recomendación de upselling enviada a tu terminal."` 
                   : `"Asigna una mesa y añade platos para comenzar el servicio técnico."`}
               </p>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 md:py-32 opacity-30 text-slate-200">
                <UtensilsCrossed className="h-16 w-16 mb-6" />
                <p className="font-black text-[10px] uppercase tracking-widest">Comanda Vacía</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50 pt-6">
                {cart.map(item => (
                  <div key={item.id} className="p-6 md:p-8 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <p className="font-black text-xs md:text-sm text-slate-900 uppercase tracking-tight">{item.name}</p>
                        <p className="text-[9px] md:text-[10px] text-slate-400 font-bold italic">{formatCurrencyDetailed(item.price)} unit.</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className={cn("h-8 w-8 transition-colors", item.notes ? "text-primary bg-primary/5" : "text-slate-200 hover:text-primary")} onClick={() => { setEditingNoteId(item.id); setTempNote(item.notes || ""); }}>
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-200 hover:text-destructive" onClick={() => removeFromCart(item.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {item.notes && (
                      <p className="bg-orange-50 text-orange-600 text-[10px] font-bold py-2 px-4 rounded-xl mb-4 italic border border-orange-100 uppercase leading-relaxed">
                        "OBS: {item.notes}"
                      </p>
                    )}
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
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-6 md:p-10 bg-slate-50/50 flex flex-col gap-6 md:gap-8">
          <div className="w-full space-y-3">
            <div className="flex justify-between text-[9px] text-slate-400 font-black tracking-widest uppercase"><span>Monto Estimado</span><span>{formatCurrencyDetailed(subtotal)}</span></div>
            <div className="flex justify-between text-3xl md:text-5xl font-black text-primary pt-6 border-t-4 border-primary/10 tracking-tighter"><span className="text-sm md:text-xl mt-1 md:mt-2 uppercase">Total</span><span>{formatCurrencyDetailed(total)}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3 md:gap-4 w-full">
            <Button variant="outline" className="h-14 md:h-16 border-slate-200 rounded-2xl font-black uppercase text-[9px] md:text-[10px] tracking-widest" disabled={cart.length === 0 || !selectedTable} onClick={handleSendToKitchen}>
              <ChefHat className="mr-2 md:mr-3 h-4 w-4 md:h-5 md:h-5" /> Enviar Cocina
            </Button>
            <Button className="h-14 md:h-16 bg-secondary hover:bg-secondary/90 rounded-2xl font-black uppercase text-[9px] md:text-[10px] tracking-widest shadow-2xl shadow-secondary/20" disabled={cart.length === 0} onClick={() => setIsBillingOpen(true)}>
              <CreditCard className="mr-2 md:mr-3 h-4 w-4 md:h-5 md:h-5" /> Cobrar Cuenta
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Note Editor Dialog */}
      <Dialog open={!!editingNoteId} onOpenChange={(open) => !open && setEditingNoteId(null)}>
        <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter flex items-center gap-3">
              <MessageSquare className="h-6 w-6 text-primary" />
              Modificación Técnica
            </DialogTitle>
            <DialogDescription className="text-xs font-bold text-slate-400 italic">Especificaciones para la preparación en cocina.</DialogDescription>
          </DialogHeader>
          <div className="py-6">
            <Textarea 
              placeholder="Ej: Término medio, sin cebolla, extra picante..."
              className="min-h-[120px] rounded-2xl bg-slate-50 border-none font-bold text-sm pt-4 uppercase"
              value={tempNote}
              onChange={(e) => setTempNote(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button className="w-full bg-primary hover:bg-primary/90 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20" onClick={saveNote}>
              Confirmar Comentario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Kitchen Ticket Preview & Print */}
      <Dialog open={isKitchenPreviewOpen} onOpenChange={setIsKitchenPreviewOpen}>
        <DialogContent className="max-w-md p-0 overflow-hidden bg-white rounded-[2.5rem] border-none shadow-2xl">
          <div className="bg-slate-900 p-8 text-white flex justify-between items-center no-print">
            <div className="flex items-center gap-3">
              <Printer className="h-6 w-6 text-primary" />
              <h3 className="text-xl font-black uppercase tracking-tighter">Ticket de Producción</h3>
            </div>
            <button onClick={() => setIsKitchenPreviewOpen(false)} className="text-slate-500 hover:text-white"><X className="h-5 w-5" /></button>
          </div>
          <div className="p-10" id="printable-ticket">
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 font-mono text-[11px] space-y-6 shadow-inner">
              <div className="text-center border-b border-slate-200 border-dashed pb-6">
                <p className="font-black uppercase tracking-[0.3em] text-slate-900">AURORA KITCHEN OS</p>
                <p className="text-[9px] opacity-60 uppercase mt-1">Comanda Técnica de Producción</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 font-black">
                <div>
                  <span className="opacity-40 uppercase block text-[8px]">Ubicación</span>
                  <span className="text-3xl tracking-tighter text-slate-900">MESA #{selectedTable}</span>
                </div>
                <div className="text-right">
                  <span className="opacity-40 uppercase block text-[8px]">Responsable</span>
                  <span className="text-xs truncate block text-primary uppercase">{user?.displayName || user?.email?.split('@')[0]}</span>
                </div>
              </div>

              <div className="border-y border-slate-200 border-dashed py-6 space-y-5">
                {cart.map((item, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between font-black text-sm">
                      <span className="flex gap-3">
                        <span className="h-5 w-5 rounded bg-slate-900 text-white flex items-center justify-center text-[10px]">{item.quantity}</span>
                        <span className="uppercase">{item.name}</span>
                      </span>
                    </div>
                    {item.notes && (
                      <div className="text-slate-900 font-black pl-4 border-l-2 border-primary/40 bg-white/50 p-2 text-[10px]">
                        * {item.notes.toUpperCase()}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="opacity-40 uppercase text-[8px]">Fecha Emisión</span>
                <span className="font-bold flex items-center gap-2">
                  <Clock className="h-3 w-3 opacity-20" />
                  {format(new Date(), "dd/MM/yy HH:mm")}
                </span>
              </div>

              <div className="text-center pt-8 opacity-30 text-[9px] font-black uppercase tracking-widest">
                <p>--- PROTOCOLO DE PRODUCCIÓN ---</p>
              </div>
            </div>
          </div>
          <DialogFooter className="p-10 pt-0 no-print flex gap-3">
            <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest" onClick={() => setIsKitchenPreviewOpen(false)}>
              Cerrar Vista
            </Button>
            <Button className="flex-1 bg-primary h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" /> Imprimir Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Checkout Dialog */}
      <Dialog open={isBillingOpen} onOpenChange={setIsBillingOpen}>
        <DialogContent className="max-w-[95vw] md:max-w-md rounded-[2.5rem] p-6 md:p-10 bg-white border-none shadow-2xl">
          <DialogHeader className="mb-6 md:mb-8">
            <DialogTitle className="text-xl md:text-2xl font-black uppercase tracking-tighter text-slate-900">Finalizar Ciclo de Mesa</DialogTitle>
            <DialogDescription className="text-[10px] font-bold text-slate-400 italic">Selecciona el método para el registro fiscal.</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-8 md:space-y-10">
            <div className="text-center py-6 md:py-8 bg-slate-50 rounded-[2rem] border border-slate-100">
              <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em] mb-1">Total a Pagar</p>
              <p className="text-3xl md:text-5xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(total)}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 md:gap-4">
              {[
                { id: "Efectivo", icon: Banknote, label: "Efectivo" },
                { id: "Datafono", icon: CreditCard, label: "Datáfono" },
                { id: "Nequi", icon: Smartphone, label: "Digital" }
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-3 p-4 md:p-6 rounded-3xl border-2 transition-all duration-300",
                    paymentMethod === method.id 
                      ? "border-primary bg-primary/5 shadow-xl scale-105" 
                      : "border-slate-100 bg-white hover:border-slate-200"
                  )}
                >
                  <method.icon className={cn("h-6 w-6 md:h-8 md:w-8", paymentMethod === method.id ? "text-primary" : "text-slate-300")} />
                  <span className={cn("text-[8px] md:text-[9px] font-black uppercase tracking-widest", paymentMethod === method.id ? "text-primary" : "text-slate-400")}>
                    {method.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <DialogFooter className="mt-8 md:mt-10 flex flex-row gap-3">
            <Button variant="ghost" onClick={() => setIsBillingOpen(false)} className="flex-1 h-12 md:h-14 rounded-2xl font-black text-[9px] uppercase tracking-widest">Volver</Button>
            <Button 
              className="flex-[2] h-12 md:h-14 bg-primary hover:bg-primary/90 text-white rounded-2xl font-black text-[9px] uppercase tracking-widest shadow-xl shadow-primary/20"
              disabled={!paymentMethod || isFinishing}
              onClick={handleFinishSale}
            >
              {isFinishing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmar Cobro"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
