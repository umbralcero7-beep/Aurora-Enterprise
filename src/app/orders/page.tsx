"use client"

import { useState } from "react"
import { 
  Clock, 
  Search, 
  UtensilsCrossed, 
  Loader2,
  ChefHat,
  ArrowRight,
  MessageSquare,
  CheckCircle2,
  User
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, updateDoc, doc } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import { formatDistanceToNow } from "date-fns"
import { es, enUS } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function OrdersPage() {
  const { t, language } = useLanguage()
  const db = useFirestore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")

  const ordersRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "orders"), orderBy("createdAt", "desc"))
  }, [db])

  const { data: orders, isLoading } = useCollection(ordersRef)

  const filteredOrders = orders?.filter(order => 
    order.tableNumber?.toString().includes(searchTerm) ||
    order.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.waiterName?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const markAsServed = async (orderId: string) => {
    if (!db) return
    try {
      await updateDoc(doc(db, "orders", orderId), { status: "Pending" })
      toast({ title: "Orden en Marcha", description: "La cocina ha recibido la señal de preparación." })
    } catch (error) {
      console.error(error)
    }
  }

  const dateLocale = language === 'es' ? es : enUS

  return (
    <div className="p-10 space-y-10 bg-white min-h-full font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Monitor de Producción</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Sincronización Crítica Meseros • Cocina</p>
        </div>
        <div className="bg-primary/10 px-6 py-3 rounded-[1.2rem] border border-primary/20 flex items-center gap-3">
          <ChefHat className="h-5 w-5 text-primary" />
          <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">Enlace Activo</span>
        </div>
      </div>

      <div className="flex gap-4 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Mesa, Mesero o Estado..." 
            className="pl-12 h-14 rounded-[1.5rem] bg-slate-50 border-none shadow-none text-xs font-bold"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="font-black text-primary uppercase text-[10px] tracking-widest">Sincronizando Comandas...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredOrders.length === 0 ? (
            <div className="col-span-full py-40 text-center border-4 border-dashed rounded-[2.5rem] bg-slate-50/50">
              <UtensilsCrossed className="h-16 w-16 mx-auto mb-6 opacity-10 text-slate-400" />
              <p className="text-slate-300 font-black uppercase text-xs tracking-widest">Sin actividad en cocina</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <Card key={order.id} className="rounded-[2rem] border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col hover:shadow-2xl transition-all duration-500 overflow-hidden bg-white">
                <CardHeader className="bg-slate-50/50 pb-6 pt-8 px-8 border-b border-slate-100">
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-1">
                      <CardTitle className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Mesa #{order.tableNumber}</CardTitle>
                      <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                        <User className="h-3 w-3 text-primary" />
                        {order.waiterName || "Anónimo"}
                      </div>
                    </div>
                    <Badge className={cn("border-none rounded-full font-black text-[8px] uppercase px-3 py-1", 
                      order.status === 'Open' ? "bg-orange-500 text-white" : "bg-emerald-500 text-white"
                    )}>
                      {order.status === 'Open' ? 'NUEVA' : 'LISTA'}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center gap-2 text-[9px] uppercase font-black tracking-widest text-slate-400">
                    <Clock className="h-3 w-3" />
                    Hace {order.createdAt ? formatDistanceToNow(new Date(order.createdAt), { locale: dateLocale }) : "---"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 pt-8 px-8">
                  <ScrollArea className="h-48 pr-4">
                    <ul className="space-y-6">
                      {order.items?.map((item: any, idx: number) => (
                        <li key={idx} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-3">
                              <span className="h-6 w-6 rounded-lg bg-slate-900 flex items-center justify-center text-[10px] font-black text-white">
                                {item.quantity}
                              </span>
                              <span className="text-xs font-black text-slate-700 uppercase tracking-tight">{item.name}</span>
                            </span>
                          </div>
                          {item.notes && (
                            <div className="bg-orange-50/50 border-l-2 border-orange-500 p-2 ml-9">
                              <p className="text-[10px] font-bold text-orange-700 uppercase italic leading-tight">
                                <MessageSquare className="h-2 w-2 inline mr-1" />
                                {item.notes}
                              </p>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                </CardContent>
                <CardFooter className="border-t border-slate-50 bg-slate-50/20 p-8">
                  <Button 
                    className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 font-black text-[9px] uppercase tracking-widest shadow-lg"
                    onClick={() => markAsServed(order.id)}
                    disabled={order.status !== 'Open'}
                  >
                    {order.status === 'Open' ? 'Marcar en Preparación' : 'Orden Lista'}
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}