
"use client"

import { useState } from "react"
import { 
  Truck, 
  Plus, 
  Search, 
  Phone, 
  MapPin, 
  User, 
  Clock, 
  CheckCircle2, 
  Loader2,
  MoreVertical,
  Navigation,
  DollarSign
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/context/language-context"
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { collection, query, orderBy, addDoc, serverTimestamp, updateDoc, doc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"
import { es, enUS } from "date-fns/locale"

export default function DeliveriesPage() {
  const { t, language } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  // Form State
  const [deliveryData, setDeliveryData] = useState({
    customerName: "",
    phone: "",
    address: "",
    total: "",
    notes: ""
  })

  const deliveriesRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "deliveries"), orderBy("createdAt", "desc"))
  }, [db])

  const { data: deliveries, isLoading } = useCollection(deliveriesRef)

  const dateLocale = language === 'es' ? es : enUS

  const handleRegister = async () => {
    if (!db || !deliveryData.customerName || !deliveryData.phone || !deliveryData.address) {
      toast({ variant: "destructive", title: "Campos Incompletos", description: "Asegúrate de llenar los datos obligatorios." })
      return
    }
    
    setLoading(true)
    try {
      await addDoc(collection(db, "deliveries"), {
        ...deliveryData,
        total: Number(deliveryData.total) || 0,
        status: "Pendiente",
        venueId: "central",
        createdAt: new Date().toISOString(),
        registeredBy: user?.email || "System"
      })
      
      toast({ title: "Domicilio Registrado", description: "El pedido ha sido enviado al flujo de despacho." })
      setIsRegisterOpen(false)
      setDeliveryData({ customerName: "", phone: "", address: "", total: "", notes: "" })
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (deliveryId: string, newStatus: string) => {
    if (!db) return
    try {
      await updateDoc(doc(db, "deliveries", deliveryId), { status: newStatus })
      toast({ title: "Estado Actualizado", description: `Pedido marcado como ${newStatus}.` })
    } catch (error) {
      console.error(error)
    }
  }

  const filteredDeliveries = deliveries?.filter(d => 
    d.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.phone?.includes(searchTerm) ||
    d.address?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <Truck className="h-8 w-8 text-primary" />
            {t.deliveries.title}
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">{t.deliveries.subtitle}</p>
        </div>
        <div className="flex gap-3">
          <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 rounded-xl h-12 px-8 font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 transition-all">
                <Plus className="mr-2 h-4 w-4" /> {t.deliveries.register}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase tracking-tighter">Nuevo Domicilio</DialogTitle>
                <DialogDescription className="text-xs font-bold italic text-slate-400">Captura de datos para entrega externa.</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t.deliveries.customer}</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                    <Input 
                      className="pl-12 h-12 rounded-xl bg-slate-50 border-none font-bold text-sm"
                      value={deliveryData.customerName}
                      onChange={(e) => setDeliveryData({...deliveryData, customerName: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t.deliveries.phone}</Label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <Input 
                        className="pl-12 h-12 rounded-xl bg-slate-50 border-none font-bold text-sm"
                        value={deliveryData.phone}
                        onChange={(e) => setDeliveryData({...deliveryData, phone: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t.deliveries.total}</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <Input 
                        type="number"
                        className="pl-12 h-12 rounded-xl bg-slate-50 border-none font-black text-primary"
                        value={deliveryData.total}
                        onChange={(e) => setDeliveryData({...deliveryData, total: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t.deliveries.address}</Label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 h-4 w-4 text-slate-300" />
                    <Textarea 
                      className="pl-12 pt-3 h-24 rounded-xl bg-slate-50 border-none font-bold text-sm"
                      value={deliveryData.address}
                      onChange={(e) => setDeliveryData({...deliveryData, address: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button className="w-full bg-primary hover:bg-primary/90 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20" onClick={handleRegister} disabled={loading}>
                  {loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Despachar Pedido"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <Input 
          placeholder="Buscar por teléfono, nombre o dirección..."
          className="pl-16 h-16 rounded-[1.8rem] bg-slate-50 border-none text-sm font-bold placeholder:text-slate-300"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="font-black text-primary uppercase text-[10px] tracking-widest">Consultando Flujo Externo...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDeliveries.length === 0 ? (
            <div className="col-span-full py-40 text-center border-4 border-dashed rounded-[2.5rem] bg-slate-50/50">
              <Truck className="h-16 w-16 mx-auto mb-6 opacity-10 text-slate-400" />
              <p className="text-slate-300 font-black uppercase text-xs tracking-widest">No hay domicilios en curso</p>
            </div>
          ) : (
            filteredDeliveries.map((delivery) => (
              <Card key={delivery.id} className="rounded-[2rem] border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col bg-white">
                <CardHeader className="bg-slate-50/50 p-8 border-b border-slate-100">
                  <div className="flex justify-between items-start mb-4">
                    <Badge className={cn("font-black text-[9px] px-4 py-1 rounded-full uppercase tracking-widest", 
                      delivery.status === 'Pendiente' ? "bg-orange-500" : 
                      delivery.status === 'En Camino' ? "bg-primary" : "bg-emerald-500"
                    )}>
                      {delivery.status}
                    </Badge>
                    <span className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      {delivery.createdAt ? formatDistanceToNow(new Date(delivery.createdAt), { locale: dateLocale }) : "---"}
                    </span>
                  </div>
                  <CardTitle className="text-lg font-black uppercase tracking-tight text-slate-900 line-clamp-1">{delivery.customerName}</CardTitle>
                  <CardDescription className="text-xs font-bold text-slate-400 flex items-center gap-2 mt-2">
                    <Phone className="h-3 w-3 text-primary" /> {delivery.phone}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-8 flex-1 space-y-6">
                  <div className="space-y-2">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Dirección de Entrega</p>
                    <p className="text-sm font-bold text-slate-700 leading-relaxed uppercase italic">"{delivery.address}"</p>
                  </div>
                  <div className="flex justify-between items-end border-t border-slate-50 pt-6">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total comanda</p>
                      <p className="text-2xl font-black text-primary tracking-tighter">{formatCurrencyDetailed(delivery.total)}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 text-slate-200">
                      <Navigation className="h-5 w-5" />
                    </Button>
                  </div>
                </CardContent>
                <CardFooter className="p-8 pt-0 bg-white">
                  <div className="grid grid-cols-2 gap-3 w-full">
                    {delivery.status === 'Pendiente' ? (
                      <Button className="w-full bg-primary h-11 rounded-xl font-black text-[9px] uppercase tracking-widest" onClick={() => updateStatus(delivery.id, "En Camino")}>
                        Marcar en Camino
                      </Button>
                    ) : delivery.status === 'En Camino' ? (
                      <Button className="w-full bg-emerald-500 h-11 rounded-xl font-black text-[9px] uppercase tracking-widest" onClick={() => updateStatus(delivery.id, "Entregado")}>
                        Confirmar Entrega
                      </Button>
                    ) : (
                      <div className="col-span-2 flex items-center justify-center gap-2 py-3 bg-emerald-50 rounded-xl text-emerald-600 font-black text-[9px] uppercase">
                        <CheckCircle2 className="h-4 w-4" /> Entrega Exitosa
                      </div>
                    )}
                    {delivery.status !== 'Entregado' && (
                      <Button variant="outline" className="w-full border-slate-100 h-11 rounded-xl font-black text-[9px] uppercase tracking-widest">
                        Ver Mapa
                      </Button>
                    )}
                  </div>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}
